// ===================== 八字核心计算 =====================

function getWuXing(ganIdx) { return Math.floor(ganIdx / 2); }
function getWuXingFromZhi(zhiIdx) { return [4,2,0,0,2,1,1,2,3,3,2,4][zhiIdx]; }
function isYinYang(idx) { return idx % 2 === 0 ? '阳' : '阴'; }
function wxColorStyle(wxIdx) { return 'color:' + WX_COLORS_STR[wxIdx]; }

function getLunarInfo(year, month, day) {
  let yearGanIdx = ((year - 4) % 10 + 10) % 10;
  let yearZhiIdx = ((year - 4) % 12 + 12) % 12;
  // 月柱：五虎遁月法
  const monthOffset = (month < 2 || (month === 1 && day < 4)) ? -1 : 0;
  const adjustedMonth = month + monthOffset;
  const lunarMonth = ((adjustedMonth + 10) % 12);
  const yearGanBase = yearGanIdx % 5;
  let monthGanIdx = (yearGanBase * 2 + lunarMonth + 2) % 10;
  let monthZhiIdx = (lunarMonth + 2) % 12;
  // 日柱：简化儒略日算法
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const dayGanIdx = ((jdn - 1) % 10 + 10) % 10;
  const dayZhiIdx = ((jdn + 1) % 12 + 12) % 12;
  return { yearGan: yearGanIdx, yearZhi: yearZhiIdx, monthGan: (monthGanIdx + 10) % 10, monthZhi: monthZhiIdx, dayGan: dayGanIdx, dayZhi: dayZhiIdx };
}

function getHourPillar(dayGanIdx, hourIdx) {
  return { hourGan: (dayGanIdx % 5 * 2 + hourIdx) % 10, hourZhi: hourIdx };
}

function getShiShen(dayGanIdx, targetGanIdx) {
  const dayWx = getWuXing(dayGanIdx), targetWx = getWuXing(targetGanIdx);
  const sameYY = (dayGanIdx % 2) === (targetGanIdx % 2);
  if (dayWx === targetWx) return sameYY ? '比肩' : '劫财';
  const diff = (targetWx - dayWx + 5) % 5;
  if (diff === 1) return sameYY ? '食神' : '伤官';
  if (diff === 2) return sameYY ? '偏财' : '正财';
  if (diff === 3) return sameYY ? '七杀' : '正官';
  if (diff === 4) return sameYY ? '偏印' : '正印';
  return '比肩';
}

function calcBazi(year, month, day, hourIdx) {
  const info = getLunarInfo(year, month, day);
  const hp = getHourPillar(info.dayGan, hourIdx);
  return {
    year: { gan: info.yearGan, zhi: info.yearZhi },
    month: { gan: info.monthGan, zhi: info.monthZhi },
    day: { gan: info.dayGan, zhi: info.dayZhi },
    hour: { gan: hp.hourGan, zhi: hp.hourZhi },
    dayGan: info.dayGan
  };
}

function countWuXing(bazi) {
  const c = [0,0,0,0,0];
  ['year','month','day','hour'].forEach(p => { c[getWuXing(bazi[p].gan)]++; c[getWuXingFromZhi(bazi[p].zhi)]++; });
  return c;
}

function countShiShen(bazi) {
  const gods = {}, pos = { year:'年柱', month:'月柱', day:'日柱', hour:'时柱' };
  ['year','month','hour'].forEach(p => {
    const ss = getShiShen(bazi.dayGan, bazi[p].gan);
    if (!gods[ss]) gods[ss] = [];
    gods[ss].push(pos[p] + '天干');
  });
  ['year','month','day','hour'].forEach(p => {
    const zhiChar = DI_ZHI[bazi[p].zhi];
    const cg = DIZHI_CANGGAN[zhiChar];
    if (cg) cg.forEach((g, i) => {
      const ss = getShiShen(bazi.dayGan, TIAN_GAN.indexOf(g));
      if (!gods[ss]) gods[ss] = [];
      gods[ss].push(pos[p] + '藏干' + ['主气','中气','余气'][i]);
    });
  });
  return gods;
}

function analyzePatterns(bazi, gods) {
  const patterns = [], has = n => gods[n] && gods[n].length > 0;
  if (has('伤官') && has('正印')) patterns.push('伤官配印');
  if (has('食神') && has('七杀')) patterns.push('食神制杀');
  if (has('正官') && has('正印')) patterns.push('官印相生');
  if (has('正财') && has('正官')) patterns.push('财官双美');
  if (has('伤官') && has('正官') && !has('正印')) patterns.push('伤官见官');
  if (has('偏印') && has('食神') && !has('偏财')) patterns.push('枭神夺食');
  const bjCount = (gods['比肩']?.length||0) + (gods['劫财']?.length||0);
  if (bjCount >= 3 && (has('正财') || has('偏财'))) patterns.push('比劫争财');
  const dayWx = getWuXing(bazi.dayGan), wxC = countWuXing(bazi);
  const selfStr = wxC[dayWx] + wxC[(dayWx+4)%5], total = wxC.reduce((a,b)=>a+b,0);
  if (selfStr > total/2) { if (has('正财')||has('偏财')) patterns.push('身旺用财'); }
  else { if (has('正印')||has('偏印')) patterns.push('身弱用印'); }
  return patterns;
}

function getDayMasterStrength(bazi) {
  const dayWx = getWuXing(bazi.dayGan), wxC = countWuXing(bazi);
  const selfStr = wxC[dayWx] + wxC[(dayWx+4)%5], total = wxC.reduce((a,b)=>a+b,0);
  const ratio = selfStr / total;
  if (ratio > 0.6) return { level:'偏旺', desc:'精力充沛个性强势，适合主导型工作', ratio };
  if (ratio > 0.45) return { level:'中和', desc:'阴阳平衡性格圆融，适应力强', ratio };
  return { level:'偏弱', desc:'性格温和需借助外力，适合文职或合作', ratio };
}

function getLuckyElements(bazi) {
  const dayWx = getWuXing(bazi.dayGan), strength = getDayMasterStrength(bazi);
  const directions = ['东方','南方','中央','西方','北方'];
  const colors = [['绿色','青色'],['红色','紫色'],['黄色','棕色'],['白色','金色'],['黑色','蓝色']];
  const numbers = [['3','8'],['2','7'],['5','0'],['4','9'],['1','6']];
  const luckyWx = strength.ratio > 0.5 ? [(dayWx+1)%5,(dayWx+2)%5] : [(dayWx+4)%5,dayWx];
  return { elements:luckyWx.map(w=>WX_NAMES[w]), direction:directions[luckyWx[0]], colors:colors[luckyWx[0]], numbers:numbers[luckyWx[0]] };
}
