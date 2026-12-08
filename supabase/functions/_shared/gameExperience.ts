export type RewardGame = "memory" | "jigsaw";
export function verifyGame(game: RewardGame, board: unknown, moves: unknown): boolean {
 if (!Array.isArray(board)||!Array.isArray(moves)||moves.length>500||moves.length===0)return false;
 const n=game==="memory"?12:9;
 if(board.length!==n||!board.every(x=>Number.isInteger(x)&&x>=0&&x<(game==="memory"?6:9)))return false;
 if(game==="memory"?Array.from({length:6},(_,i)=>board.filter(x=>x===i).length).some(x=>x!==2):new Set(board).size!==9)return false;
 const state=[...board], found=new Set<number>();
 for(const move of moves){
  if(!Array.isArray(move)||move.length!==2||!move.every(x=>Number.isInteger(x)&&x>=0&&x<n)||move[0]===move[1])return false;
  const [a,b]=move;
  if(game==="memory"){
   if(found.has(a)||found.has(b))return false;
   if(state[a]===state[b]){found.add(a);found.add(b);}
  }else{[state[a],state[b]]=[state[b],state[a]];}
 }
 return game==="memory"?found.size===12:state.every((x,i)=>x===i);
}
// Only call verifyGame with a server-issued, authenticated board.
// Client-generated boards or a boolean completion flag are not proof.
