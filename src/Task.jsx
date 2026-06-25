import { clsFor } from './steps.jsx'

export default function Task({ label, vip }) {
  return (
    <span className={'task ' + clsFor(label) + (vip ? ' vip' : '')}>{label}</span>
  )
}
