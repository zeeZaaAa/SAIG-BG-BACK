import { InjectModel } from '@nestjs/mongoose';
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { User, UserDocument } from 'src/schemas/user.schema';
import { Model, Types } from 'mongoose';
import { RefreshToken } from 'src/schemas/refreshToken.schema';
import { CloundService } from 'src/clound/clound.service';
import { Image, ImageDocument, defaultProfilePic } from 'src/schemas/image.schema';
import { UpdateUserDto } from './dto/update-user.dto';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Image.name) private imageModel: Model<ImageDocument>,
    private readonly cloundService: CloundService,
  ) { }

  async create(email: string, userName: string, passWdHash: string): Promise<UserDocument> {
    return await this.userModel.create({
      email,
      userName,
      passWdHash,
      pic: '69161079c95321b683b3d3e7',
    });
  }

  async setCurrentRefreshToken(userId: string, refreshTokenId: string | null) {
    await this.userModel.findByIdAndUpdate(userId, { refreshTokenId });
  }

  async setBooking(id: string, bookingId: string) {
    await this.userModel.findByIdAndUpdate(id, { $push: { bookingIds: bookingId } });
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    const user = await this.userModel
      .findOne({ email })
      .populate('bookingIds')
      .exec();
    return user;
  }

  async getById(userId: string): Promise<(UserDocument & { refreshTokenId?: RefreshToken }) | null> {
    return await this.userModel.findById(userId)
      .populate<{ refreshTokenId: RefreshToken }>('refreshTokenId')
      .exec();
  }

  async me(id: string): Promise<UserDocument> {
    const me = await this.userModel.findById(id).select('-passWdHash').populate('pic').exec();
    if (!me) throw new NotFoundException('User not found');
    return me
  }

  async update(userId: string, file: Express.Multer.File, updateUserDto: UpdateUserDto): Promise<UserDocument & { pic: ImageDocument }> {
    const user = await this.userModel.findById(userId)
      .populate<{ pic: ImageDocument }>('pic')
      .exec();

    if (!user) throw new NotFoundException('User not found');
    if (!file) {
      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        {
          ...updateUserDto,
        },
        { new: true }
      ).select('-passWdHash').populate<{ pic: ImageDocument }>('pic').exec();
      if (!updatedUser) throw new NotFoundException('User not found');

      return updatedUser;

    }

    const oldPic = user.pic;

    const folder = 'profile_pics';
    const filename = `${Date.now()}_${file.originalname}`;
    const result = await this.cloundService.uploadToCloudinary(file.buffer, folder, filename);

    const newImage = await this.imageModel.create({
      secure_url: result.secure_url,
      public_id: result.public_id,
      version: result.version,
      width: result.width,
      height: result.height,
      format: result.format,
    });

    if (oldPic && oldPic.public_id !== defaultProfilePic.public_id) {
      await this.cloundService.destroy(oldPic.public_id);
      await this.imageModel.findByIdAndDelete(oldPic._id);
    }
    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      {
        ...updateUserDto,
        pic: newImage._id,
      },
      { new: true }
    ).select('-passWdHash').populate<{ pic: ImageDocument }>('pic').exec();
     if (!updatedUser) throw new NotFoundException('User not found');

    return updatedUser

  }


}
