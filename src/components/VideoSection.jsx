import video from '../assets/life.mp4'
import poster from '../assets/poster.jpg'
import { LeafLogo } from './Icons.jsx'

export default function VideoSection() {
  return (
    <section id="watch" className="container video-sec">
      <div className="video-text">
        <span className="pill-tag"><LeafLogo size={16} />See it in action</span>
        <h2>Drink your coffee.<br />Then eat the cup.</h2>
        <p className="muted">Watch how an edible cup holds a hot drink, stays crisp and leaves nothing behind.</p>
        <ul className="checks"><li>Holds hot coffee and tea</li><li>Strong enough to carry</li><li>Zero waste when you finish</li></ul>
      </div>
      <div className="video-frame">
        <video src={video} poster={poster} controls playsInline preload="metadata" aria-label="Edible cup video" />
      </div>
    </section>
  )
}
