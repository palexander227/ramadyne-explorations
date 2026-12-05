export const walk={gray:[0,1,3,2],binary:[0,1,2,3]};
export function stepInfo(order,i){const a=walk[order],from=a[i],to=a[(i+1)%a.length];return {from,to,answer:['neither','B','A','both'][from^to]}}
