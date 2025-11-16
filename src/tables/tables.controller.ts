import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { SearchTableDto } from './dto/search-table.dto';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles/role.guard';

@Controller('tables')
@UseGuards(RolesGuard)
export class TablesController {
  constructor(private readonly tablesService: TablesService) { }

  @Post('create')
  @Roles('admin')
  async create(@Body() createTableDto: CreateTableDto) {
    return await this.tablesService.create(createTableDto);
  }
  
  @Get('search')
  @Roles('admin', 'user')
  async search(@Query() searchTableDto: SearchTableDto) {
    return await this.tablesService.search(searchTableDto);
  }

  @Get()
  @Roles('admin', 'user')
  async all() {
    return await this.tablesService.allTables();
  }
  
  @Patch('patch/:id')
  @Roles('admin')
  async update(@Param('id') id: string, @Body() updateTableDto: UpdateTableDto) {
    return await this.tablesService.update(id, updateTableDto);
  }

  @Delete('delete/:id')
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return await this.tablesService.remove(id);
  }

}
