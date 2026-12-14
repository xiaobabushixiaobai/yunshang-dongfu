// Sale prices are per finished piece; years and output are per batch.
window.DongfuProduction = (() => {
  const mat = (type, lv, n) => ({type, lv, n});
  const crop = (key, n=1) => ({type:'plant', key, n});
  const item = (key, n=1) => ({type:'item', key, n});
  const recipe = (key, name, rank, years, out, price, cost, desc) =>
    ({key, name, rank, years, out, price, cost, desc});
  const animals = [
    {key:'rabbitFiber', name:'桃枝兔绒', beast:'桃枝玉兔'},
    {key:'craneFeather', name:'流云鹤羽', beast:'流云仙鹤'},
    {key:'deerVelvet', name:'霜松鹿茸', beast:'霜松灵鹿'}
  ];
  const alchemy = [
    recipe('grassDewPill','草露丸',1,2,2,110,[mat('herb',1,2),crop('goldTree')],'枫露叶取汁，稻谷磨粉成丸。'),
    recipe('herbPill','百草丸',1,2,2,150,[mat('herb',1,2),item('tenderLeaf',2),crop('redFruit')],'草叶与丹露果汁熬成的药丸。'),
    recipe('velvetPill','鹿茸养元丹',1,3,1,285,[item('deerVelvet'),crop('iceLotus'),mat('herb',1,1),item('cloudRayScale')],'月白花瓣与鹿茸、枫露药汁合炼，再将云鳐珠鳞研粉作丹衣。'),
    recipe('mapleDewPowder','枫露散',1,2,1,90,[item('woodChips'),mat('herb',1,1)],'碎木作薪，以文火焙干枫露叶，研成细散。'),
    recipe('snowDewPill','雪参草露丹',2,3,2,190,[mat('herb',2,2),item('grassDewPill')],'将雪参根须与草露丸复炼。'),
    recipe('redGinsengPaste','丹露参膏',2,4,2,265,[mat('herb',2,2),crop('redFruit'),crop('goldTree'),item('redSpiritCap')],'朱纹菌盖与雪参同煎，滤汁后兑入丹露果汁，以米粉收膏。'),
    recipe('ginsengVelvetPill','参茸养元丹',2,5,2,345,[mat('herb',2,2),item('velvetPill')],'以雪参根须复炼鹿茸养元丹。')
  ];
  const forge = [
    recipe('ironNail','铁钉',1,2,4,45,[mat('ore',1,2),item('woodChips',2)],'碎木烧炭，铁矿锻钉。'),
    recipe('sealBlank','锻铁符坯',1,3,2,100,[mat('ore',1,2),item('woodChips'),item('stoneChips')],'铁料锻成薄坯，以碎石磨平刻符面。'),
    recipe('craneArrow','鹤羽箭',1,3,3,100,[mat('ore',1,1),mat('wood',1,2),item('craneFeather'),item('jadeBambooJoint')],'铁作箭头，柳枝作杆，鹤羽作翎。削青玉竹节为箍，扣紧箭头。'),
    recipe('copperRing','赤铜环',2,3,4,75,[mat('ore',2,2),item('woodChips',2)],'以木炭熔铜，锻环收口。'),
    recipe('mapleChest','铜箍木匣',2,4,1,470,[mat('wood',2,2),mat('ore',2,1),item('ironNail',2)],'枫木制匣，铜皮包角，以铁钉固定。'),
    recipe('copperDisk','嵌铜符盘',2,4,1,500,[mat('ore',2,2),item('sealBlank'),item('stoneChips'),item('brookScute')],'铁坯嵌铜，以碎石磨平盘面。将溪纹甲片镶入盘心，沿水纹刻出符路。')
  ];
  const talismans = [
    recipe('fireCharm','引火符',1,2,2,145,[mat('wood',1,1),item('woodChips',2),crop('redFruit'),item('lanternMothDust')],'柳皮制纸，以炭粉和果胶调墨，蘸灯蛾金粉点出引火符眼。'),
    recipe('returnTalisman','回城符',1,3,2,125,[crop('goldTree'),item('rabbitFiber'),item('woodChips',2)],'以兔绒固纸、米浆施胶，在野外引符可返回洞府。'),
    recipe('qiTalisman','聚气符',1,3,1,230,[mat('wood',1,1),crop('iceLotus'),mat('herb',1,1)],'在柳皮纸上以花瓣、叶汁描出聚气纹。'),
    recipe('greenLeafCharm','青叶符',1,2,1,90,[mat('wood',1,1),item('tenderLeaf')],'取烟柳嫩枝的树皮压成符纸，以嫩叶汁描出符纹。'),
    recipe('mapleFireCharm','枫纹引火符',2,4,2,265,[mat('wood',2,1),item('fireCharm'),crop('redFruit')],'取枫木刻版，以果胶将枫纹压印在引火符上。'),
    recipe('copperWard','铜纹护身符',2,3,2,175,[mat('ore',2,1),mat('wood',2,1),item('rabbitFiber'),item('brookScute')],'枫木为胎，嵌铜丝，以兔绒捻绳。将溪纹甲片磨薄，贴在符背。'),
    recipe('ironQiCharm','铁胎聚气符',2,5,1,750,[mat('ore',2,1),item('sealBlank'),item('qiTalisman')],'将聚气符贴合锻铁符坯，以赤铜封边。')
  ];
  return {animals, alchemy, forge, talismans, all:[...alchemy,...forge,...talismans]};
})();
