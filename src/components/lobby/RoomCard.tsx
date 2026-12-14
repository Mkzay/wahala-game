interface RoomCardProps {
  name: string
  mode: string
  rounds: string
  status: 'Waiting' | 'Live'
  players: string
}

export function RoomCard({ name, mode, rounds, status, players }: RoomCardProps) {
  return (
    <article className="mh-room">
      <img alt="" src={status==='Live'?'/lagoon.svg':'/scenes/bus.svg'}/>
      <div><strong>{name}</strong>{mode} · {rounds}</div>
      <div><b>{status}</b><br/>{players} seats</div>
    </article>
  )
}
