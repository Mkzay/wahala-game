import { GameCard } from '../game/GameCard'

export function Courtyard(){
  return <div className="courtyard">
    <h2>Every round,<br/>new trouble.</h2>
    <div aria-hidden="true">
      <GameCard card={{id:'triangle',suit:'triangle',value:8}} isPlayable={false}/>
      <GameCard card={{id:'star',suit:'star',value:2}} isPlayable={false}/>
      <GameCard card={{id:'wild',suit:'whot',value:20}} isPlayable={false}/>
    </div>
  </div>
}
