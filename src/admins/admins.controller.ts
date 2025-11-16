import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles/role.guard';

@Controller('admins')
@UseGuards(RolesGuard)
export class AdminsController {
    constructor(private readonly adminsService: AdminsService) { }

    @Get(':id')
    @Roles('admin')
    async get(@Req() req: Request) {
        return this.adminsService.me(req['user'].id);
    }
}
