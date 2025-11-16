import { Injectable } from '@nestjs/common';
import { UnverifyUser, UnverifyUserDocument } from 'src/schemas/unverifyUser.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class UnverifyUsersService {
    constructor(
        @InjectModel(UnverifyUser.name) private unverifyUserModel: Model<UnverifyUserDocument>,
    ) { }


    async findByToken(verifyTokenHash: string): Promise<UnverifyUserDocument | null> {
        return await this.unverifyUserModel.findOne({ verifyTokenHash } ).exec();
    }


    async createUnverifyUser(email: string, userName: string, passWdHash: string, expireAt: Date, verifyTokenHash: string): Promise<UnverifyUserDocument> {
        return await this.unverifyUserModel.findOneAndUpdate(
            { email },
            {
                $set: {
                    userName,
                    passWdHash,
                    verifyTokenHash,
                    expireAt,
                },
            },
            { upsert: true, new: true }
        ).exec();
    }

    async delete(id: string) {
        await this.unverifyUserModel.findByIdAndDelete(id);
    }

}
