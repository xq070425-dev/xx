export type NavSection = 'home' | 'roles' | 'craft' | 'stage' | 'heritage';

export type PuppetRoleId = 'caishen' | 'wenchou' | 'wukong' | 'zhongkui';

export interface StringAllocation {
  headAndFace: number;
  shouldersAndArms: number;
  handsAndFingers: number;
  torsoAndWaist: number;
  legsAndFeet: number;
  propsAndTricks: number;
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  craftNote: string;
  material: string;
  x: number;
  y: number;
}

export interface PuppetRole {
  id: PuppetRoleId;
  hangdang: string;
  title: string;
  romanizedName: string;
  characterName: string;
  eraTag: string;
  stringCount: number;
  heightCm: number;
  weightGrams: number;
  repertoire: string[];
  vocalStyle: string;
  summary: string;
  verticalNotes: string[];
  colorPrimary: string;
  colorSecondary: string;
  colorAccent: string;
  headwear: 'wealth-hat' | 'wenchou-cap' | 'monkey-crown' | 'zhongkui-crown';
  propType: 'fan' | 'satchel' | 'staff' | 'sword';
  propName: string;
  faceMark: 'clown-red-nose' | 'wenchou-nose' | 'monkey-face' | 'zhongkui-beard';
  stringAllocation: StringAllocation;
  hotspots: AnatomyHotspot[];
}

export type AssemblyPartId = 'head' | 'torso' | 'arms' | 'legs' | 'costume';

export interface AssemblyPartSpec {
  id: AssemblyPartId;
  stepOrder: number;
  name: string;
  traditionalTerm: string;
  material: string;
  description: string;
  jointMechanism: string;
}

export interface CraftProcessStep {
  step: number;
  title: string;
  subtitle: string;
  durationDays: string;
  tools: string;
  detail: string;
}

export interface RiggingStringNode {
  id: string;
  name: string;
  group: '主控线' | '表情线' | '臂腕线' | '腰腿线' | '特技线';
  boardPosition: '中轴横梁' | '前排指钩' | '左右翼钩' | '底梁副钩';
  targetJoint: string;
  anchorX: number;
  anchorY: number;
  boardX: number;
  boardY: number;
  actionEffect: string;
  tensionN: number;
}

export interface PuppetPose {
  paddleX: number;
  paddleY: number;
  paddleTilt: number;
  headNod: number;
  headTurn: number;
  torsoSway: number;
  leftArmRaise: number;
  leftForearmBend: number;
  rightArmRaise: number;
  rightForearmBend: number;
  leftLegLift: number;
  rightLegLift: number;
}

export type ChoreographyPresetId = 'idle' | 'bow' | 'walk' | 'fan' | 'blessing' | 'drunk';

export interface ChoreographyPreset {
  id: ChoreographyPresetId;
  name: string;
  operaSource: string;
  description: string;
  cadenceBpm: number;
}

export interface HeritageTimelineItem {
  dynasty: string;
  period: string;
  title: string;
  summary: string;
  milestoneStat: string;
}
