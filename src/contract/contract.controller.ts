import {
  Controller,
  Get,
  Post,
  Body,
  Header,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ContractService } from './contract.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('contract')
@UseGuards(AuthGuard('jwt'))
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @Get('selected-list')
  @Header('Cache-Control', 'no-cache, no-store, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  getSelectedList() {
    console.log('xxxxxxxxxxxx');
    return this.contractService.getSelectedList();
  }

  @Get('date-list')
  @Header('Cache-Control', 'no-cache, no-store, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  getContractDateList() {
    return this.contractService.getContractDateList();
  }

  @Get('strike-price-list')
  @Header('Cache-Control', 'no-cache, no-store, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  getStrikePriceList(@Query('pinzhong') pinzhong: string) {
    return this.contractService.getStrikePriceList(pinzhong);
  }

  @Post('sort')
  updateSelectedListSort(@Body('selectedList') selectedList: string[]) {
    return this.contractService.updateSelectedListSort(selectedList);
  }

  @Post('delete')
  removeSelectedItem(@Body('removeItem') removeItem: string) {
    return this.contractService.removeSelectedItem(removeItem);
  }

  @Post('add')
  addSelectedItem(@Body('addItem') addItem: string) {
    return this.contractService.addSelectedItem(addItem);
  }

  @Get('widget')
  @Header('Cache-Control', 'no-cache, no-store, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  getWidgetRequest() {
    return this.contractService.getWidgetRequest();
  }
}
