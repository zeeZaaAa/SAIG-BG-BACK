import { IsString, IsEmail, IsStrongPassword, IsNotEmpty } from 'class-validator';

export class RegisterDto {
    @IsEmail()
    @IsNotEmpty()
    readonly email: string;

    @IsString()
    @IsNotEmpty()
    readonly userName: string;

    @IsString()
    @IsNotEmpty()
    @IsStrongPassword({
        minLength: 8,      
        minLowercase: 1,    
        minUppercase: 1,    
        minNumbers: 1,
        minSymbols: 0,
    })
    readonly passWd: string;
}