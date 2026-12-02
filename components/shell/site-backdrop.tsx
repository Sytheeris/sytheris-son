/**
 * Frosted-glass stage behind every page: this week's trending covers, blown up and blurred into colour,
 * seen through a milky pane with fine grain. Pure CSS and server-rendered, so it costs no JS and never
 * shifts layout. Data-saver mode drops the images and keeps just the pane.
 */
export function SiteBackdrop({ covers }: { covers: string[] }) {
  const tiles = covers.filter(Boolean).slice(0, 12)
  return (
    <div className="sy-backdrop" aria-hidden="true">
      {tiles.length > 0 && (
        <div className="sy-backdrop-art">
          {tiles.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`${src}-${i}`} src={src || '/placeholder.svg'} alt="" loading={i < 4 ? 'eager' : 'lazy'} decoding="async" fetchPriority="low" referrerPolicy="no-referrer" />
          ))}
        </div>
      )}
      <div className="sy-backdrop-pane" />
    </div>
  )
}
