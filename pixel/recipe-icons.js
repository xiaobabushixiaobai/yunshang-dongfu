// Shared by recipe previews, inventory, traders, crafting and loot.
window.DongfuRecipeIcons=(()=>{
  const cures=['slow','stun','sleep','freeze','burn','poison','numb','bind','confuse','sealed'];
  const sigils=['atk','def','hp','speed'];
  function render(recipe){
    const rank=Math.max(1,Math.min(5,Number(recipe.rank)||1));
    const art=(set,n)=>'pixel/recipes/'+set+n+'.png';
    const name=(recipe.name||'').split(' · ')[0];
    if(recipe.track==='pass')return art('crafts',rank);
    if(recipe.track==='talismans'){
      if(recipe.boost)return art('crafts',6+Math.max(0,sigils.indexOf(recipe.boost.stat)));
      return art('crafts',recipe.intermediate?rank+10:recipe.tradeOnly?10:rank+5);
    }
    if(recipe.track==='alchemy'){
      if(cures.includes(recipe.cure))return art('elixirs',1+cures.indexOf(recipe.cure));
      if(recipe.intermediate||/[引散粉砂膏]$/.test(name))return art('elixirs',20+rank);
      if(recipe.heal||/[液露汁酒汤]$/.test(name))return art('elixirs',10+rank);
      if(recipe.essence)return 'pixel/regions/spirits/ascendPill'+rank+'.webp';
      return art('elixirs',rank+15);
    }
    if(recipe.tradeOnly||/环|扣|匣|钉/.test(name))return art('crafts',/[环扣]/.test(name)?17:15+rank);
    if(!recipe.intermediate){
      if(/[剑刀匕簪针箭]/.test(name))return 'pixel/regions/spirits/blade'+rank+'.webp';
      if(/[印佩牌坠镯]/.test(name))return 'pixel/regions/spirits/pendant'+rank+'.webp';
    }
    return art('crafts',rank+20);
  }
  return {render};
})();
