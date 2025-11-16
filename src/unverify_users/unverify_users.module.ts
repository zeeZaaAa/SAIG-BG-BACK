import { Module } from '@nestjs/common';
import { UnverifyUsersService } from './unverify_users.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UnverifyUser, UnverifyUserSchema } from 'src/schemas/unverifyUser.schema';

@Module({
    imports: [MongooseModule.forFeature([{name: UnverifyUser.name, schema: UnverifyUserSchema}])],
    providers: [UnverifyUsersService],
    exports: [UnverifyUsersService],
})
export class UnverifyUsersModule {}

