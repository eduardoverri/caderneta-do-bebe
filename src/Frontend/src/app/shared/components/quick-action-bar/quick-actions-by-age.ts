import { BabyModel } from '../../../core/state/baby.store';
import { AppIconName } from '../icon/icon.component';

export type QuickNavTarget =
  | 'dashboard'
  | 'routine'
  | 'sleep'
  | 'feeding'
  | 'solids'
  | 'allergens'
  | 'diapers'
  | 'health'
  | 'vaccines'
  | 'medications'
  | 'growth'
  | 'growth-form'
  | 'milestones'
  | 'caderneta';

export type QuickActionTopic =
  | 'feeding'
  | 'sleep'
  | 'diaper'
  | 'health'
  | 'growth'
  | 'milestone';

export type QuickInstantActionId = 'quick-breast' | 'quick-nap' | 'quick-diaper';

export type ChildAgeStageId =
  | '0_TO_5_MONTHS'
  | '6_TO_11_MONTHS'
  | '12_TO_23_MONTHS'
  | '24_TO_47_MONTHS'
  | '48_PLUS_MONTHS';

export interface SmartQuickAction {
  id: string;
  title: string;
  subtitle: string;
  topic: QuickActionTopic;
  icon: AppIconName;
  kind: 'instant' | 'navigate';
  instantAction?: QuickInstantActionId;
  navTarget?: QuickNavTarget;
}

export interface SmartQuickActionContext {
  baby: BabyModel;
  lastBreastSide: 'Left' | 'Right';
  napCount: number;
  expectedNaps: number;
  totalDiaperChanges: number;
  isLowHydrationAlert: boolean;
  activeAllergenTrialsCount: number;
  referenceDate?: Date;
}

export interface SmartQuickActionPlan {
  stageId: ChildAgeStageId;
  stageLabel: string;
  ageMonthsUsed: number;
  usedCorrectedAge: boolean;
  items: readonly [
    SmartQuickAction,
    SmartQuickAction,
    SmartQuickAction,
    SmartQuickAction,
    SmartQuickAction
  ];
}

function parseCalendarDateUtc(value: string | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    return Date.UTC(year, month, day);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
}

function calculateCalendarMonths(startUtc: number, endUtc: number): number {
  if (endUtc <= startUtc) return 0;

  const startDate = new Date(startUtc);
  const endDate = new Date(endUtc);

  let totalMonths =
    (endDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12 +
    (endDate.getUTCMonth() - startDate.getUTCMonth());

  if (endDate.getUTCDate() < startDate.getUTCDate()) {
    totalMonths -= 1;
  }

  return Math.max(0, totalMonths);
}

export function resolveAgeMonthsForQuickActions(
  baby: BabyModel,
  referenceDate: Date = new Date()
): { chronologicalMonths: number; effectiveMonths: number; usedCorrectedAge: boolean } {
  const birthUtc = parseCalendarDateUtc(baby?.birthDate);
  if (birthUtc === null) {
    return { chronologicalMonths: 0, effectiveMonths: 0, usedCorrectedAge: false };
  }

  const refUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const chronologicalMonths = calculateCalendarMonths(birthUtc, refUtc);
  const gestationalWeeks = baby.gestationalWeeks ?? 40;
  const gestationalDays = baby.gestationalDays ?? 0;

  if (chronologicalMonths < 24 && gestationalWeeks > 0 && gestationalWeeks < 37) {
    const prematureDays = Math.max(0, 40 * 7 - (gestationalWeeks * 7 + gestationalDays));
    const correctedBirthUtc = birthUtc + prematureDays * 86400000;
    const correctedMonths = calculateCalendarMonths(correctedBirthUtc, refUtc);
    return {
      chronologicalMonths,
      effectiveMonths: correctedMonths,
      usedCorrectedAge: true
    };
  }

  return {
    chronologicalMonths,
    effectiveMonths: chronologicalMonths,
    usedCorrectedAge: false
  };
}

export function resolveAgeStageId(effectiveMonths: number): ChildAgeStageId {
  if (effectiveMonths < 6) return '0_TO_5_MONTHS';
  if (effectiveMonths < 12) return '6_TO_11_MONTHS';
  if (effectiveMonths < 24) return '12_TO_23_MONTHS';
  if (effectiveMonths < 48) return '24_TO_47_MONTHS';
  return '48_PLUS_MONTHS';
}

function formatWeightKg(weightGrams: number | undefined): string | null {
  if (!weightGrams || weightGrams <= 0) return null;
  return (weightGrams / 1000).toFixed(1).replace('.', ',');
}

function countDueVaccines(baby: BabyModel, chronologicalMonths: number): number {
  const vaccines = baby?.vaccines ?? [];
  return vaccines.filter(
    v => v.status === 'Overdue' || (v.status === 'Pending' && v.recommendedMonth <= chronologicalMonths)
  ).length;
}

export function buildSmartQuickActions(ctx: SmartQuickActionContext): SmartQuickActionPlan {
  const { chronologicalMonths, effectiveMonths, usedCorrectedAge } = resolveAgeMonthsForQuickActions(
    ctx.baby,
    ctx.referenceDate
  );
  const stageId = resolveAgeStageId(effectiveMonths);

  const nextBreastLabel = ctx.lastBreastSide === 'Left' ? 'Direita' : 'Esquerda';
  const weightKg = formatWeightKg(ctx.baby?.currentWeightGrams);
  const heightCm = ctx.baby?.currentHeightCm && ctx.baby.currentHeightCm > 0 ? ctx.baby.currentHeightCm : null;
  const dueVaccinesCount = countDueVaccines(ctx.baby, chronologicalMonths);

  const diaperSubtitle = ctx.isLowHydrationAlert
    ? 'Atenção à hidratação · Registrar código U2 agora'
    : ctx.totalDiaperChanges > 0
      ? `Registrar código U2 · Hoje: ${ctx.totalDiaperChanges} troca(s)`
      : 'Registrar código U2 · Urina volume médio';

  const medicationSubtitle = weightKg
    ? `Calcular dose segura para ${weightKg} kg e intervalos`
    : 'Calcular dose por peso e controlar intervalos';

  const quickBreastAction: SmartQuickAction = {
    id: 'quick-breast',
    title: 'Mamada em livre demanda',
    subtitle: `Registrar 15 min · Próxima mama: ${nextBreastLabel}`,
    topic: 'feeding',
    icon: 'droplet',
    kind: 'instant',
    instantAction: 'quick-breast'
  };

  const quickDiaperAction: SmartQuickAction = {
    id: 'quick-diaper',
    title: 'Troca de fralda habitual',
    subtitle: diaperSubtitle,
    topic: 'diaper',
    icon: 'diaper',
    kind: 'instant',
    instantAction: 'quick-diaper'
  };

  const buildQuickNapAction = (title: string, fallbackExpected: number): SmartQuickAction => {
    const targetNaps = ctx.expectedNaps > 0 ? ctx.expectedNaps : fallbackExpected;
    const napLabel = targetNaps === 1 ? 'soneca' : 'sonecas';
    return {
      id: 'quick-nap',
      title,
      subtitle: `Registrar 60 min · Hoje: ${ctx.napCount}/${targetNaps} ${napLabel}`,
      topic: 'sleep',
      icon: 'moon',
      kind: 'instant',
      instantAction: 'quick-nap'
    };
  };

  const medicationAction: SmartQuickAction = {
    id: 'medications',
    title: 'Dose segura e medicação',
    subtitle: medicationSubtitle,
    topic: 'health',
    icon: 'pill',
    kind: 'navigate',
    navTarget: 'medications'
  };

  switch (stageId) {
    case '0_TO_5_MONTHS':
      return {
        stageId,
        stageLabel: '0 a 5 meses · Aleitamento exclusivo',
        ageMonthsUsed: effectiveMonths,
        usedCorrectedAge,
        items: [
          quickBreastAction,
          quickDiaperAction,
          buildQuickNapAction('Soneca no berço', 4),
          {
            id: 'feeding-detail',
            title: 'Leite extraído, fórmula ou timer',
            subtitle: 'Cronometrar mamas ou registrar volume em mL',
            topic: 'feeding',
            icon: 'milk',
            kind: 'navigate',
            navTarget: 'feeding'
          },
          {
            id: 'diapers-detail',
            title: 'Fralda com evacuação',
            subtitle: 'Registrar cor e consistência das fezes (p. 18)',
            topic: 'diaper',
            icon: 'activity',
            kind: 'navigate',
            navTarget: 'diapers'
          }
        ]
      };

    case '6_TO_11_MONTHS':
      return {
        stageId,
        stageLabel: '6 a 11 meses · Introdução alimentar',
        ageMonthsUsed: effectiveMonths,
        usedCorrectedAge,
        items: [
          quickBreastAction,
          {
            id: 'solids',
            title: 'Registrar refeição sólida',
            subtitle: 'Montar prato com os 4 grupos alimentares',
            topic: 'feeding',
            icon: 'utensils',
            kind: 'navigate',
            navTarget: 'solids'
          },
          buildQuickNapAction('Soneca no berço', 2),
          quickDiaperAction,
          {
            id: 'allergens',
            title: 'Testar novo alérgeno',
            subtitle:
              ctx.activeAllergenTrialsCount > 0
                ? `${ctx.activeAllergenTrialsCount} alimento(s) em monitoramento de 72h`
                : 'Acompanhamento de 72h na introdução alimentar',
            topic: 'feeding',
            icon: 'shield',
            kind: 'navigate',
            navTarget: 'allergens'
          }
        ]
      };

    case '12_TO_23_MONTHS':
      return {
        stageId,
        stageLabel: '1 a 2 anos · Refeições da família',
        ageMonthsUsed: effectiveMonths,
        usedCorrectedAge,
        items: [
          {
            id: 'solids',
            title: 'Registrar refeição sólida',
            subtitle: 'Prato da família com os 4 grupos alimentares',
            topic: 'feeding',
            icon: 'utensils',
            kind: 'navigate',
            navTarget: 'solids'
          },
          buildQuickNapAction('Soneca diurna', 1),
          quickDiaperAction,
          {
            id: 'feeding-milk',
            title: 'Amamentação ou leite',
            subtitle: `Peito, leite extraído ou copinho · Próxima: ${nextBreastLabel}`,
            topic: 'feeding',
            icon: 'milk',
            kind: 'navigate',
            navTarget: 'feeding'
          },
          medicationAction
        ]
      };

    case '24_TO_47_MONTHS':
      return {
        stageId,
        stageLabel: '2 a 3 anos · Primeira infância e desfralde',
        ageMonthsUsed: effectiveMonths,
        usedCorrectedAge,
        items: [
          {
            id: 'solids',
            title: 'Refeição do dia',
            subtitle: 'Registrar grupos alimentares e aceitação',
            topic: 'feeding',
            icon: 'utensils',
            kind: 'navigate',
            navTarget: 'solids'
          },
          {
            id: 'sleep-detail',
            title: 'Registrar sono',
            subtitle: 'Sono noturno ou soneca da tarde',
            topic: 'sleep',
            icon: 'moon',
            kind: 'navigate',
            navTarget: 'sleep'
          },
          medicationAction,
          {
            id: 'diapers-potty',
            title: 'Fralda ou desfralde',
            subtitle: 'Acompanhar hidratação, evacuação e desfralde',
            topic: 'diaper',
            icon: 'diaper',
            kind: 'navigate',
            navTarget: 'diapers'
          },
          {
            id: 'milestones',
            title: 'Marcos e desenvolvimento',
            subtitle:
              effectiveMonths <= 30
                ? 'Checklist da idade e triagem M-CHAT-R/F™'
                : 'Acompanhar marcos da primeira infância',
            topic: 'milestone',
            icon: 'trophy',
            kind: 'navigate',
            navTarget: 'milestones'
          }
        ]
      };

    case '48_PLUS_MONTHS':
      return {
        stageId,
        stageLabel: '4 anos ou mais · Infância e vigilância',
        ageMonthsUsed: effectiveMonths,
        usedCorrectedAge,
        items: [
          {
            id: 'solids',
            title: 'Refeição do dia',
            subtitle: 'Registrar alimentação equilibrada e grupos',
            topic: 'feeding',
            icon: 'utensils',
            kind: 'navigate',
            navTarget: 'solids'
          },
          {
            id: 'sleep-night',
            title: 'Sono noturno',
            subtitle: 'Registrar duração e qualidade do sono',
            topic: 'sleep',
            icon: 'moon',
            kind: 'navigate',
            navTarget: 'sleep'
          },
          medicationAction,
          {
            id: 'growth-form',
            title: 'Nova medida e PA',
            subtitle:
              weightKg && heightCm
                ? `Última: ${weightKg} kg · ${heightCm} cm · Peso, estatura e PA`
                : 'Registrar peso, estatura, IMC e pressão arterial',
            topic: 'growth',
            icon: 'ruler',
            kind: 'navigate',
            navTarget: 'growth-form'
          },
          {
            id: 'vaccines',
            title: 'Carteira de vacinação',
            subtitle:
              dueVaccinesCount > 0
                ? `${dueVaccinesCount} vacina(s) pendente(s) para a idade`
                : 'Consultar reforços e vacinas de campanha',
            topic: 'health',
            icon: 'syringe',
            kind: 'navigate',
            navTarget: 'vaccines'
          }
        ]
      };
  }
}
