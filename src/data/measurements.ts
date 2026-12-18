export type Measurement={timestamp:string;zone:string;tag:string;value:number;unit:string;quality:'good'|'uncertain'|'bad';source:string};
export type QualityPrediction={batchId:string;predictedDefectRate:number;confidence:number;modelVersion:string;createdAt:string;inputsHash:string};
// Empty by design. Never seed this store with invented plant measurements.
export const measurements:Measurement[]=[];export const predictions:QualityPrediction[]=[];
