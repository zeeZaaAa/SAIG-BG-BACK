import { Injectable, UnauthorizedException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RefreshToken, RefreshTokenDocument } from 'src/schemas/refreshToken.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RegisterDto } from './dto/register.dto';
import { MailService } from 'src/mail/mail.service';
import * as crypto from 'crypto';
import { UnverifyUsersService } from 'src/unverify_users/unverify_users.service';
import { ConfigService } from '@nestjs/config';
import { AdminsService } from 'src/admins/admins.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(RefreshToken.name) private readonly refreshTokenModel: Model<RefreshTokenDocument>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly unverifyUsersService: UnverifyUsersService,
    private readonly configService: ConfigService,
    private readonly adminsService: AdminsService,
  ) { }

  async register(registerDto: RegisterDto): Promise<{ message: string }> {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) throw new ConflictException('Email already exists');

    const hashedPassword = await bcrypt.hash(registerDto.passWd, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const verifyTokenHash = crypto.createHash('sha256').update(verifyToken).digest('hex');

    const verifyLink = `${process.env.FRONT_API}/auth/verify?token=${verifyToken}`;

    await this.unverifyUsersService.createUnverifyUser(
      registerDto.email,
      registerDto.userName,
      hashedPassword,
      expiresAt,
      verifyTokenHash
    );

    setImmediate(async () => {
      try {
        await this.mailService.sendVerificationEmail(registerDto.email, verifyLink);
        console.log(`Verification email sent to ${registerDto.email}`);
      } catch (err) {
        console.error(`Failed to send verification email to ${registerDto.email}:`, err);
      }
    });

    return { message: 'Registration received. Please check your email shortly to verify.' };
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const unverifyUser = await this.unverifyUsersService.findByToken(hashed);

    if (!unverifyUser) {
      throw new BadRequestException('Invalid or expired token');
    }

    const unverifyUserId: string = (unverifyUser._id as Types.ObjectId).toString();

    if (unverifyUser.expireAt.getTime() < Date.now()) {
      await this.unverifyUsersService.delete(unverifyUserId);
      throw new BadRequestException('Token expired');
    }

    await this.usersService.create(
      unverifyUser.email,
      unverifyUser.userName,
      unverifyUser.passWdHash
    );

    await this.unverifyUsersService.delete(unverifyUserId);

    return { message: 'Email verified successfully' };
  }

  async signIn(email: string, passWd: string): Promise<{ access_token: string; refresh_token: string }> {
    const admin = await this.adminsService.isAdmin(email, passWd);
    if (admin) {
      const payload = { id: admin._id, userName: admin.email, role: 'admin' };
      const accessToken = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWTSECRET_ACCESS'),
        expiresIn: '60s',
      });
      const refreshToken = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWTSECRET_REFRESH'),
        expiresIn: '5h',
      });

      await this.refreshTokenModel.deleteMany({ _id: admin._id });

      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
      const refreshTokenDoc = await this.refreshTokenModel.create({
        userId: admin._id,
        hashToken: hashedRefreshToken,
      });

      const refreshTokenId: string = (refreshTokenDoc._id as Types.ObjectId).toString();
      await this.adminsService.setCurrentRefreshToken(String(admin._id), refreshTokenId);

      return { access_token: accessToken, refresh_token: refreshToken };
    }
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(passWd, user.passWdHash);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

    const userId: string = (user._id as Types.ObjectId).toString();

    const payload = { id: userId, userName: user.userName, role: 'user' };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWTSECRET_ACCESS'),
      expiresIn: '60s',
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWTSECRET_REFRESH'),
      expiresIn: '1d',
    });

    await this.refreshTokenModel.deleteMany({ userId });

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    const refreshTokenDoc = await this.refreshTokenModel.create({
      userId,
      hashToken: hashedRefreshToken,
    });

    const refreshTokenId: string = (refreshTokenDoc._id as Types.ObjectId).toString();
    await this.usersService.setCurrentRefreshToken(userId, refreshTokenId);

    return { access_token: accessToken, refresh_token: refreshToken };
  }

  async refreshTokens(refreshToken: string): Promise<{ access_token: string; refresh_token: string }> {
    if (!refreshToken) throw new UnauthorizedException('No refresh token provided');

    const old_payload = await this.jwtService.verifyAsync(refreshToken, {
      secret: this.configService.get<string>('JWTSECRET_REFRESH'),
    });


    const { id, userName, role, exp ,iat } = old_payload;
    if (!id || !userName || !role) throw new ForbiddenException('Invalid token');

    if (role === 'admin') {
      const admin = await this.adminsService.getById(id);
      if (!admin || !admin.refreshTokenId)
        throw new ForbiddenException('Invalid refresh token');

      const refreshTokenDoc = admin.refreshTokenId as RefreshTokenDocument;

      const isValid = await bcrypt.compare(refreshToken, refreshTokenDoc.hashToken);
      if (!isValid) throw new UnauthorizedException('Invalid refresh token');

      const adminStr: string = (admin._id as Types.ObjectId).toString();
      const payload = { id: adminStr, userName: admin.email, role: 'admin' };

      const newAccessToken = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWTSECRET_ACCESS'),
        expiresIn: '60s',
      });
      const newRefreshToken = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWTSECRET_REFRESH'),
        expiresIn: '5h',
      });

      refreshTokenDoc.hashToken = await bcrypt.hash(newRefreshToken, 10);
      await refreshTokenDoc.save();

      return { access_token: newAccessToken, refresh_token: newRefreshToken };
    }

    const user = await this.usersService.getById(id);

    if (!user || !user.refreshTokenId) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const refreshTokenDoc = user.refreshTokenId as RefreshTokenDocument;

    const isValid = await bcrypt.compare(refreshToken, refreshTokenDoc.hashToken);
    if (!isValid) throw new UnauthorizedException('Invalid refresh token');

    const userIdStr: string = (user._id as Types.ObjectId).toString();
    const payload = { id: userIdStr, userName: user.userName, role: 'user' };

    const newAccessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWTSECRET_ACCESS'),
      expiresIn: '60s',
    });
    const newRefreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWTSECRET_REFRESH'),
      expiresIn: '1d',
    });

    refreshTokenDoc.hashToken = await bcrypt.hash(newRefreshToken, 10);
    await refreshTokenDoc.save();

    return { access_token: newAccessToken, refresh_token: newRefreshToken };
  }

  async logout(userId: string, role: string): Promise<{ message: string }> {
    if (!userId) throw new UnauthorizedException('Not logged in');

    if (role === 'admin') {
      await this.adminsService.setCurrentRefreshToken(userId, null);
      return { message: 'Admin logged out successfully' };
    }

    if (role === 'user') {
      await this.usersService.setCurrentRefreshToken(userId, null);
      return { message: 'User logged out successfully' };
    }
    throw new ForbiddenException('Unknown role');
  }

}
