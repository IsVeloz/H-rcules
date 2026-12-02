import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth';
import type { ChainVerification } from './audit.chain';
import { AuditService } from './audit.service';

@ApiTags('Auditoría')
@ApiBearerAuth()
@Controller('v1/admin/audit')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get('verify')
  @Roles('admin')
  @ApiOperation({ summary: 'Verifica que la cadena de auditoría no haya sido alterada' })
  verify(): Promise<ChainVerification> {
    return this.audit.verify();
  }
}
