import { Body, Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Roles } from '../auth';
import { SubjectService } from '../identity';
import type { Purpose } from './consent.catalog';
import { GrantConsentDto, PurposeDto, PurposeStateDto } from './consent.dto';
import type { PurposeState } from './consent.policy';
import { ConsentService } from './consent.service';

function toDto(state: PurposeState[]): PurposeStateDto[] {
  return state.map((entry) => ({ ...entry, updatedAt: entry.updatedAt?.toISOString() ?? null }));
}

@ApiTags('Consentimiento')
@ApiBearerAuth()
@Controller('v1')
export class ConsentController {
  constructor(
    private readonly consents: ConsentService,
    private readonly subjects: SubjectService,
  ) {}

  @Get('consent/purposes')
  @ApiOperation({ summary: 'Propósitos de consentimiento con su versión de texto vigente' })
  @ApiOkResponse({ type: [PurposeDto] })
  listPurposes(): readonly Purpose[] {
    return this.consents.listPurposes();
  }

  @Get('me/consents')
  @Roles('usuario')
  @ApiOperation({ summary: 'Estado de mis consentimientos' })
  @ApiOkResponse({ type: [PurposeStateDto] })
  async myConsents(@CurrentUser() user: AuthUser): Promise<PurposeStateDto[]> {
    const subjectId = await this.subjects.resolveSubjectId(user.userId);
    return toDto(await this.consents.getState(subjectId));
  }

  @Put('me/consents/:purpose')
  @Roles('usuario')
  @ApiOperation({ summary: 'Aceptar un propósito en la versión de texto vigente' })
  @ApiOkResponse({ type: [PurposeStateDto] })
  async grant(
    @CurrentUser() user: AuthUser,
    @Param('purpose') purpose: string,
    @Body() body: GrantConsentDto,
  ): Promise<PurposeStateDto[]> {
    const subjectId = await this.subjects.resolveSubjectId(user.userId);
    return toDto(await this.consents.grant(subjectId, purpose, body.textVersion, user.userId));
  }

  @Delete('me/consents/:purpose')
  @HttpCode(200)
  @Roles('usuario')
  @ApiOperation({ summary: 'Revocar un propósito con efecto inmediato' })
  @ApiOkResponse({ type: [PurposeStateDto] })
  async revoke(@CurrentUser() user: AuthUser, @Param('purpose') purpose: string): Promise<PurposeStateDto[]> {
    const subjectId = await this.subjects.resolveSubjectId(user.userId);
    return toDto(await this.consents.revoke(subjectId, purpose, user.userId));
  }
}
