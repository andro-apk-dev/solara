// energyData.js
export const getEnergyData = () => {
  const production = (Math.random() * 500 + 500).toFixed(0); // between 500 and 1000 kWh
  const consumption = (Math.random() * 400 + 300).toFixed(0); // between 300 and 700 kWh
  const timestamp = new Date().toLocaleTimeString();
  const solar=parseFloat((production*Math.random())).toFixed(0);
  const wind=parseFloat((production-solar)*Math.random()).toFixed(0);
  const hydro=parseFloat((production-solar-wind)).toFixed(0);
  const productionBreakdown=[
    {name:'Solar',value:solar},
    {name:'Wind',value:wind},
    {name:'Hydro',value:hydro},
  ];
  
  return {
    production,
    consumption,
    timestamp,
    productionBreakdown
  };
};
