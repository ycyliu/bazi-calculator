// ===================== 渲染函数 =====================

function renderBaziChart(bazi) {
  const labels = ['年柱','月柱','日柱','时柱'], pillars = ['year','month','day','hour'];
  let h = '<div class="bazi-chart">';
  pillars.forEach((p, i) => {
    const gc = TIAN_GAN[bazi[p].gan], zc = DI_ZHI[bazi[p].zhi];
    const gw = WU_XING[bazi[p].gan], zw = DZ_WX[bazi[p].zhi];
    const gy = isYinYang(bazi[p].gan), zy = isYinYang(bazi[p].zhi);
    const ss = p==='day'?'日主':getShiShen(bazi.dayGan,bazi[p].gan);
    const cg = DIZHI_CANGGAN[zc];
    h += `<div class="bazi-pillar fade-in" style="animation-delay:${i*.1}s">
      <div class="pillar-label">${labels[i]}</div>
      <div class="pillar-stem" style="${wxColorStyle(getWuXing(bazi[p].gan))}">${gc}</div>
      <div class="pillar-branch" style="${wxColorStyle(getWuXingFromZhi(bazi[p].zhi))}">${zc}</div>
      <div class="pillar-info">${gy}${gw} · ${zy}${zw}<br><span style="color:var(--gold-light)">${ss}</span><br><span style="font-size:.9em">藏: ${cg?cg.join(' '):'-'}</span></div>
    </div>`;
  });
  return h + '</div>';
}

function renderWuXingBars(bazi) {
  const c = countWuXing(bazi), total = c.reduce((a,b)=>a+b,0);
  let h = '<div style="margin:16px 0">';
  WX_NAMES.forEach((n,i) => {
    const pct = Math.round(c[i]/total*100);
    h += `<div class="element-bar-wrap"><div class="element-bar-label" style="${wxColorStyle(i)}">${n}</div><div class="element-bar-bg"><div class="element-bar-fill" style="width:${pct}%;background:${WX_COLORS_STR[i]}"></div></div><div class="element-bar-val">${c[i]}个 ${pct}%</div></div>`;
  });
  const missing = WX_NAMES.filter((_,i)=>c[i]===0);
  if (missing.length) h += `<div style="margin-top:10px;font-size:.88em;color:#e74c3c">⚠ 五行缺：${missing.join('、')}</div>`;
  return h + '</div>';
}

function renderShiShen(bazi) {
  const gods = countShiShen(bazi);
  const allGods = ['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印'];
  let h = '<div class="gods-grid">';
  allGods.forEach(name => {
    const positions = gods[name]||[];
    if (!positions.length) return;
    const ex = GOD_EXPLAIN[name];
    h += `<div class="god-tag"><div class="god-name">${name}</div><div class="god-pos">${positions.length}个</div>
      <div class="tooltip-box"><div class="tooltip-title">${name}</div>
      <div><strong>定义：</strong>${ex.meaning}</div>
      <div style="margin-top:6px"><strong>特质：</strong>${ex.traits}</div>
      <div style="margin-top:6px"><strong>事业：</strong>${ex.career}</div>
      <div style="margin-top:6px"><strong>关系：</strong>${ex.relation}</div>
      <div style="margin-top:6px;font-size:.9em;color:var(--text-muted)"><strong>位置：</strong>${positions.join('、')}</div>
      </div></div>`;
  });
  return h + '</div>';
}

function renderPatterns(bazi) {
  const gods = countShiShen(bazi), patterns = analyzePatterns(bazi, gods);
  if (!patterns.length) return '<div style="color:var(--text-muted);font-size:.9em">未发现特殊格局组合</div>';
  let h = '<div class="pattern-tags">';
  patterns.forEach(p => {
    const info = PATTERN_EXPLAIN[p]||{desc:'特殊格局',type:'neutral'};
    const icon = info.type==='good'?'✨':info.type==='caution'?'⚡':'💫';
    h += `<div class="pattern-tag ${info.type}">${icon} ${p}<div class="tooltip-box"><div class="tooltip-title">${p}</div><div>${info.desc}</div></div></div>`;
  });
  return h + '</div>';
}

function renderDayMaster(bazi) {
  const dg = TIAN_GAN[bazi.dayGan], dw = WX_NAMES[getWuXing(bazi.dayGan)], dy = isYinYang(bazi.dayGan);
  const s = getDayMasterStrength(bazi), sx = SHENG_XIAO[bazi.year.zhi];
  return `<div class="daymaster-box"><div class="daymaster-char" style="${wxColorStyle(getWuXing(bazi.dayGan))}">${dg}</div><div class="daymaster-info">日主 · ${dy}${dw} · 身${s.level} · ${sx}年生人</div><div class="daymaster-info" style="margin-top:4px">${s.desc}</div></div>`;
}

function renderLucky(bazi) {
  const l = getLuckyElements(bazi);
  return `<div class="lucky-section">
    <div class="lucky-item"><div class="lucky-label">喜用五行</div><div class="lucky-value">${l.elements.join('、')}</div></div>
    <div class="lucky-item"><div class="lucky-label">有利方位</div><div class="lucky-value">${l.direction}</div></div>
    <div class="lucky-item"><div class="lucky-label">幸运颜色</div><div class="lucky-value">${l.colors.join('、')}</div></div>
    <div class="lucky-item"><div class="lucky-label">幸运数字</div><div class="lucky-value">${l.numbers.join('、')}</div></div>
  </div>`;
}

function renderInterpretation(bazi, gender) {
  const dw = WX_NAMES[getWuXing(bazi.dayGan)], dy = isYinYang(bazi.dayGan), dg = TIAN_GAN[bazi.dayGan];
  const s = getDayMasterStrength(bazi), wxC = countWuXing(bazi), gods = countShiShen(bazi);
  const wxDesc = {'木':'如参天大树，性格正直仁慈，有上进心和创造力','火':'如烈焰燃烧，性格热情奔放，有领导力和感染力','土':'如厚重大地，性格稳重踏实，有包容心和责任感','金':'如坚硬钢铁，性格果断刚毅，有原则性和决断力','水':'如江河奔流，性格聪慧灵活，有智慧和适应力'};
  let career = '';
  if (gods['正官']||gods['七杀']) career += '命中官杀旺，适合管理、行政、法律等需要权威的工作。';
  if (gods['食神']||gods['伤官']) career += '食伤星旺，有艺术创作天赋，适合文艺、设计、技术研发等。';
  if (gods['正财']||gods['偏财']) career += '财星透出，有经商头脑，适合金融、商贸、投资等。';
  if (gods['正印']||gods['偏印']) career += '印星旺相，适合学术研究、教育培训、文化出版等。';
  if (!career) career = '命局平衡适应面广，建议根据个人兴趣选择发展方向。';
  const weakWx = WX_NAMES.filter((_,i)=>wxC[i]<=1);
  const healthMap = {'木':'肝胆','火':'心脏','土':'脾胃','金':'肺部','水':'肾脏'};
  const health = weakWx.length ? `五行${weakWx.join('、')}较弱，需注意${weakWx.map(w=>healthMap[w]).join('、')}方面保养。` : '五行较为均衡，整体健康良好，注意劳逸结合。';
  let relation = '';
  if (gender==='male') { relation = gods['正财']?'正财入命，婚姻稳定妻子贤惠。':gods['偏财']?'偏财旺相，异性缘佳但感情复杂需用心经营。':'财星不显，晚婚可能性较大但成婚后较稳定。'; }
  else { relation = gods['正官']?'正官入命，有望遇到可靠伴侣婚姻和谐。':gods['七杀']?'七杀透出，感情经历丰富对象多有个性魅力。':'官星不显，对伴侣要求较高适合晚婚。'; }
  return `<div class="interp-section"><div class="interp-title">🌟 性格分析</div><div class="interp-text">日主<strong>${dg}${dw}</strong>，${dy}性，${wxDesc[dw]}。日主${s.level}，${s.desc}。</div></div>
  <div class="interp-section"><div class="interp-title">💼 事业方向</div><div class="interp-text">${career}</div></div>
  <div class="interp-section"><div class="interp-title">💝 感情婚姻</div><div class="interp-text">${relation}</div></div>
  <div class="interp-section"><div class="interp-title">🏥 健康提示</div><div class="interp-text">${health}</div></div>`;
}

function starsHtml(score, max) {
  let h = '';
  for (let i = 0; i < max; i++) h += `<span class="star ${i<score?'':'empty'}">★</span>`;
  return h;
}

function renderFortune(bazi, year, type, gender) {
  if (type === 'year') {
    let yg = ((year-4)%10+10)%10, yz = ((year-4)%12+12)%12;
    const ss = getShiShen(bazi.dayGan, yg);
    const dayZhi = DI_ZHI[bazi.day.zhi], yearBranch = DI_ZHI[yz];
    let br = '';
    if (LIU_HE[dayZhi+yearBranch]||LIU_HE[yearBranch+dayZhi]) br = '六合 — 有贵人相助，诸事顺遂';
    if (LIU_CHONG[dayZhi+yearBranch]||LIU_CHONG[yearBranch+dayZhi]) br = '六冲 — 变动较大，需谨慎行事';
    const fMap = {'比肩':{s:3,a:{c:'竞争增多需展现实力',w:'财运平稳不宜投机',r:'社交活跃朋友增多',h:'精力旺盛注意过劳'}},'劫财':{s:2,a:{c:'有竞争压力需防小人',w:'破财风险增加谨慎投资',r:'桃花旺但需防三角关系',h:'注意意外伤害'}},'食神':{s:4,a:{c:'创意涌现才华得展',w:'财源广进口福不断',r:'感情甜蜜家庭和睦',h:'心情愉悦身体康健'}},'伤官':{s:3,a:{c:'创新突破但需注意人际',w:'偏财运佳正财一般',r:'感情有波折需多包容',h:'注意情绪管理'}},'偏财':{s:4,a:{c:'投资机会多贵人运佳',w:'偏财运旺有意外收获',r:'异性缘佳社交频繁',h:'注意饮食和睡眠'}},'正财':{s:4,a:{c:'工作稳定上升有加薪机会',w:'正财运旺收入增加',r:'感情稳定有结婚迹象',h:'整体良好'}},'七杀':{s:2,a:{c:'压力增大但也有升职机会',w:'财运起伏需谨慎',r:'感情有挑战需要磨合',h:'注意精神压力和睡眠'}},'正官':{s:4,a:{c:'仕途通达有升迁机会',w:'财运稳健稳中有升',r:'感情正式化有好消息',h:'身心平衡状态良好'}},'偏印':{s:3,a:{c:'适合学习进修思维活跃',w:'财运一般宜储蓄',r:'感情需要更多沟通',h:'注意消化系统'}},'正印':{s:5,a:{c:'贵人相助学业事业双丰收',w:'财运平稳有贵人带财',r:'感情温馨家庭幸福',h:'身体健康心态积极'}}};
    const f = fMap[ss]||fMap['比肩'];
    const aIcons = {c:'💼 事业',w:'💰 财运',r:'💝 感情',h:'🏥 健康'};
    let h = `<div class="card fade-in"><div class="card-title"><span class="icon">📅</span> ${year}年（${TIAN_GAN[yg]}${DI_ZHI[yz]}年）流年运势</div>
      <div class="daymaster-box"><div class="daymaster-char" style="${wxColorStyle(getWuXing(yg))}">${TIAN_GAN[yg]}${DI_ZHI[yz]}</div>
      <div class="daymaster-info">流年十神：${ss} · 综合评分：${starsHtml(f.s,5)}</div>
      ${br?`<div class="daymaster-info" style="margin-top:4px;color:var(--gold-light)">${br}</div>`:''}</div>
      <div class="fortune-timeline">`;
    Object.entries(f.a).forEach(([k,v]) => { h += `<div class="fortune-item"><div class="fortune-period">${aIcons[k]}</div><div class="fortune-desc">${v}</div></div>`; });
    return h + '</div></div>';
  } else if (type === 'month') {
    let h = `<div class="card fade-in"><div class="card-title"><span class="icon">📅</span> ${year}年逐月运势</div><div class="fortune-timeline">`;
    const mDescs = ['新年伊始宜规划布局，避免冲动决策。','运势渐升社交活跃，有贵人相助。','事业机遇多需谨慎选择，不宜贪多。','财运亨通适合投资理财，注意健康。','人际关系和谐，感情有新发展。','半年节点宜回顾总结，调整方向。','运势稳定上升，适合推进重要项目。','桃花运旺，单身者有望脱单。','收获之月前期努力开始见成效。','变动之月需灵活应对，避免固执。','贵人运佳有意外惊喜和好消息。','年末收官宜储蓄积累，为来年做准备。'];
    for (let m = 1; m <= 12; m++) {
      const ms = (year*13+m*7+bazi.dayGan*3)%10, ss = getShiShen(bazi.dayGan, ms);
      const sc = Math.max(1,Math.min(5,Math.floor((ms+bazi.dayGan)%5)+1));
      h += `<div class="fortune-item"><div class="fortune-period">${m}月 · ${ss} ${starsHtml(sc,5)}</div><div class="fortune-desc">${mDescs[m-1]}</div></div>`;
    }
    return h + '</div></div>';
  } else {
    let h = `<div class="card fade-in"><div class="card-title"><span class="icon">🔄</span> 大运走势（十年一运）</div><div class="fortune-timeline">`;
    const birthYear = parseInt(document.getElementById('year').value);
    const dir = ((gender==='male'&&bazi.year.gan%2===0)||(gender==='female'&&bazi.year.gan%2===1))?1:-1;
    const dDescs = ['早年运势奠定基础关键期。性格养成和学业发展的重要阶段。','青年发展期事业起步，人生方向逐渐明确适合拓展人脉。','事业上升期努力有回报。抓住机遇勇于突破自我。','中年黄金期社会地位和经济实力提升。注意平衡工作与家庭。','成熟稳定期阅历丰富判断力增强。适合稳健投资和传承规划。','收获期前半生积累开始见效。注意健康保持良好心态。','晚年安享期宜修身养性，享受天伦之乐。','暮年运势平安喜乐为上。积德行善福泽后人。'];
    for (let i = 0; i < 8; i++) {
      const mg = ((bazi.month.gan+dir*(i+1))%10+10)%10, mz = ((bazi.month.zhi+dir*(i+1))%12+12)%12;
      const ageS = (i+1)*10-7, ageE = ageS+9, yS = birthYear+ageS, yE = birthYear+ageE;
      const ss = getShiShen(bazi.dayGan, mg), sc = Math.max(1,Math.min(5,Math.floor((mg+bazi.dayGan+i)%5)+1));
      h += `<div class="fortune-item"><div class="fortune-period" style="${wxColorStyle(getWuXing(mg))}">${TIAN_GAN[mg]}${DI_ZHI[mz]}大运 · ${ageS}-${ageE}岁（${yS}-${yE}年）${starsHtml(sc,5)}</div><div class="fortune-desc">十神：<strong>${ss}</strong>。${dDescs[i]}</div></div>`;
    }
    return h + '</div></div>';
  }
}

function renderMatch(bazi1, gender1, bazi2, gender2) {
  let score = 60; const details = [];
  // 年支
  const c1 = DI_ZHI[bazi1.year.zhi]+DI_ZHI[bazi2.year.zhi], c1r = DI_ZHI[bazi2.year.zhi]+DI_ZHI[bazi1.year.zhi];
  if (LIU_HE[c1]||LIU_HE[c1r]) { score+=12; details.push({t:'年支六合 ✨',d:'双方年支形成六合关系，天生缘分深厚容易互相吸引。',p:true}); }
  if (LIU_CHONG[c1]||LIU_CHONG[c1r]) { score-=10; details.push({t:'年支六冲 ⚡',d:'年支相冲性格差异较大，需更多包容和沟通。',p:false}); }
  // 日支
  const d1 = DI_ZHI[bazi1.day.zhi]+DI_ZHI[bazi2.day.zhi], d1r = DI_ZHI[bazi2.day.zhi]+DI_ZHI[bazi1.day.zhi];
  if (LIU_HE[d1]||LIU_HE[d1r]) { score+=15; details.push({t:'日支六合 💕',d:'日支六合是婚配最佳组合之一，夫妻宫互相吸引婚后甜蜜。',p:true}); }
  if (LIU_CHONG[d1]||LIU_CHONG[d1r]) { score-=8; details.push({t:'日支六冲 💔',d:'日支相冲代表夫妻宫有冲突，需双方努力经营。',p:false}); }
  // 日干合
  if (Math.abs(bazi1.day.gan-bazi2.day.gan)===5) { score+=10; details.push({t:'日干相合 🤝',d:'日主天干相合心灵相通价值观一致，理想婚配。',p:true}); }
  // 五行互补
  const wx1=countWuXing(bazi1), wx2=countWuXing(bazi2); let comp=0;
  for(let i=0;i<5;i++){if(wx1[i]<=1&&wx2[i]>=3)comp++;if(wx2[i]<=1&&wx1[i]>=3)comp++;}
  if (comp>=2) { score+=8; details.push({t:'五行互补 🌈',d:'双方五行形成良好互补，一方不足被另一方弥补。',p:true}); }
  // 生肖
  const sx1=SHENG_XIAO[bazi1.year.zhi], sx2=SHENG_XIAO[bazi2.year.zhi];
  const sxH={'鼠牛':1,'虎猪':1,'兔狗':1,'龙鸡':1,'蛇猴':1,'马羊':1};
  const sxC={'鼠马':1,'牛羊':1,'虎猴':1,'兔鸡':1,'龙狗':1,'蛇猪':1};
  if (sxH[sx1+sx2]||sxH[sx2+sx1]) { score+=8; details.push({t:`生肖相合（${sx1}+${sx2}）🎊`,d:'生肖六合天生一对，性格互补婚后幸福美满。',p:true}); }
  if (sxC[sx1+sx2]||sxC[sx2+sx1]) { score-=6; details.push({t:`生肖相冲（${sx1}+${sx2}）⚠`,d:'生肖相冲性格上容易产生摩擦，关键在于相互理解。',p:false}); }
  // 阴阳互济
  const s1=getDayMasterStrength(bazi1), s2=getDayMasterStrength(bazi2);
  if ((s1.ratio>0.5&&s2.ratio<=0.5)||(s1.ratio<=0.5&&s2.ratio>0.5)) { score+=5; details.push({t:'阴阳互济 ☯',d:'一方身旺一方身弱形成自然平衡，相互扶持优势互补。',p:true}); }
  score = Math.max(20,Math.min(99,score));
  let summary = score>=85?'天作之合！命理高度契合婚后幸福美满。':score>=70?'良缘佳配！有较好缘分基础用心经营白头偕老。':score>=55?'中等缘分。有一定磨合空间需双方共同努力。':'缘分较浅。某些方面差异较大需更多耐心与包容。';

  let h = `<div class="card fade-in"><div class="card-title"><span class="icon">💕</span> 合婚测算结果</div>
    <div style="text-align:center;padding:20px"><div class="match-score">${score}</div><div class="match-score-label">姻缘契合度</div>
    <div style="color:var(--text-muted);font-size:.9em;line-height:1.6;max-width:400px;margin:0 auto">${summary}</div></div>
    <div class="match-detail">`;
  details.forEach(d => {
    h += `<div class="match-item" style="border-color:${d.p?'rgba(46,204,113,.2)':'rgba(231,76,60,.2)'}"><div class="match-item-title">${d.t}</div><div class="match-item-text">${d.d}</div></div>`;
  });
  if (!details.length) h += '<div class="match-item"><div class="match-item-title">综合分析</div><div class="match-item-text">双方命理无明显相冲相合关系，整体较为平和中性。</div></div>';
  return h + '</div></div>';
}
