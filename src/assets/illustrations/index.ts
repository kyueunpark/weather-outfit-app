const placeholder = require('./placeholder.png');

const illustrations: Record<string, any> = {
  male_hot_casual: placeholder,
  male_hot_semi: placeholder,
  male_hot_formal: placeholder,
  male_warm_casual: placeholder,
  male_warm_semi: placeholder,
  male_warm_formal: placeholder,
  male_mild_casual: placeholder,
  male_mild_semi: placeholder,
  male_mild_formal: placeholder,
  male_cool_casual: placeholder,
  male_cool_semi: placeholder,
  male_cool_formal: placeholder,
  male_cold_casual: placeholder,
  male_cold_semi: placeholder,
  male_cold_formal: placeholder,
  female_hot_casual: placeholder,
  female_hot_semi: placeholder,
  female_hot_formal: placeholder,
  female_warm_casual: placeholder,
  female_warm_semi: placeholder,
  female_warm_formal: placeholder,
  female_mild_casual: placeholder,
  female_mild_semi: placeholder,
  female_mild_formal: placeholder,
  female_cool_casual: placeholder,
  female_cool_semi: placeholder,
  female_cool_formal: placeholder,
  female_cold_casual: placeholder,
  female_cold_semi: placeholder,
  female_cold_formal: placeholder,
};

export function getIllustration(key: string): any {
  return illustrations[key] ?? placeholder;
}
