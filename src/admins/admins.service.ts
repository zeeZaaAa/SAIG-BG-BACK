import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, AdminDocument } from 'src/schemas/admin.schema';
import * as bcrypt from 'bcrypt';
import { RefreshToken } from 'src/schemas/refreshToken.schema';

@Injectable()
export class AdminsService {
    constructor(
        @InjectModel(Admin.name) private readonly adminModel: Model<AdminDocument>,
    ) { }

    async isAdmin(email: string, passWd: string): Promise<AdminDocument | null> {
        const admin = await this.adminModel.findOne({ email });

        if (admin) {
            const isPasswordValid = await bcrypt.compare(passWd, admin.passWdHash);
            if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');
        }

        return admin
    }

    async me(id: string): Promise<boolean>{
        const admin = await this.adminModel.findById(id);
        if(!admin) return false
        return true
    }

    async setCurrentRefreshToken(id: string, refreshTokenId: string | null) {
        await this.adminModel.findByIdAndUpdate(id, { refreshTokenId });
    }

    async getById(id: string): Promise<(AdminDocument & { refreshTokenId?: RefreshToken }) | null> {
        return this.adminModel.findById(id)
            .populate<{ refreshTokenId: RefreshToken }>('refreshTokenId')
            .exec();
    }

} 
