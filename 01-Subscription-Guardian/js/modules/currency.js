export const currencies = ["USD","PKR","EUR","GBP","AED","SAR","CAD","AUD","INR","JPY"];
export function setCurrency(value) {
  localStorage.setItem("sgCurrency",value);
}
