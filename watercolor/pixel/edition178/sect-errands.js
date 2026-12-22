// Each resident owns one persistent request. Amounts and payment flow into the quest editor.
window.DongfuSectErrands=[
  ['first-leaves','神农院试药','叶青梧','herb',2,7,'神农院需取一级灵草试药。采集枫露叶，按清单所列数量交予叶青梧。'],
  ['beast-ration','添一份兽粮','白栖云','rice',1,6,'御兽峰以金穗稻谷作兽粮。备齐所需稻谷，交予御兽师白栖云。'],
  ['array-stones','阵脚补石','苏照雪','ore',2,7,'阵法阁需以一级矿材加固阵基。采集溪纹铁矿，按清单所列数量交予阵师苏照雪。'],
  ['first-rice','收购第一季金穗稻谷','温迟','rice',10,8,'杂物厅征收首季金穗稻谷。可在收获前向温迟接取委托，备齐稻谷后交付。'],
].map(([key,title,owner,goods,amount,reward,description])=>({id:'sect-'+key,key,title,owner,goods,amount,description,reward:Math.ceil(reward*12/5)*5}));
