// Product photo on a tile background. See the `photo()` options in data/home.js.
function Photo({ photo, className = '', background = 'bg-tile' }) {
  const blend = photo.blend ? 'mix-blend-multiply' : ''
  return (
    <div aria-hidden className={`relative overflow-hidden ${background} ${className}`}>
      {photo.crop ? (
        // Zoomed crop: sized from the tile's height so the photo keeps its proportions.
        <img
          src={photo.src}
          alt=""
          loading="lazy"
          style={{ height: photo.crop.height, top: photo.crop.top }}
          className={`absolute left-1/2 w-auto max-w-none min-w-full -translate-x-1/2 object-cover ${blend}`}
        />
      ) : (
        <img
          src={photo.src}
          alt=""
          loading="lazy"
          style={photo.position ? { objectPosition: photo.position } : undefined}
          className={`absolute inset-0 size-full max-w-none ${photo.cover ? 'object-cover' : 'object-contain'} ${blend}`}
        />
      )}
    </div>
  )
}

export default Photo
