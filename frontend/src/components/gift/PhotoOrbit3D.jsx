import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, RoundedBox, Sparkles, Text } from '@react-three/drei'
import { X } from 'lucide-react'
import {
  ExtrudeGeometry,
  MathUtils,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
} from 'three'

export const EVERLY_PALETTE = Object.freeze({
  peach: '#F6BFAF',
  blush: '#F5D0D0',
  softPink: '#FBE9E3',
  ivory: '#FFF9F3',
  sage: '#D9E9DD',
  skySage: '#B8D5CD',
  coral: '#E8B6A9',
  taupe: '#C9B8A8',
  readableInk: '#705449',
})

const CARD_DEPTH = 0.12

function getComposition(total, width) {
  const mobile = width < 640
  const columns = mobile ? Math.min(3, total) : total <= 3 ? total : total <= 6 ? 3 : 5
  const rows = Math.ceil(total / columns)
  const cardWidth = mobile
    ? total > 6 ? 1.34 : total > 3 ? 1.48 : 1.68
    : total === 1 ? 2.1 : total <= 3 ? 1.85 : total <= 6 ? 1.68 : 1.53
  const cardHeight = cardWidth * 1.32
  const stepX = cardWidth + (mobile ? 0.28 : total <= 3 ? 0.62 : 0.48)
  const stepY = cardHeight + (mobile ? 0.2 : 0.42)
  const layouts = Array.from({ length: total }, (_, index) => {
    const row = Math.floor(index / columns)
    const itemsInRow = Math.min(columns, total - row * columns)
    const column = index - row * columns

    return {
      width: cardWidth,
      height: cardHeight,
      row,
      position: [
        (column - (itemsInRow - 1) / 2) * stepX,
        ((rows - 1) / 2 - row) * stepY + Math.sin(index * 1.7) * 0.12,
        Math.sin(index * 2.1) * 0.34 + (row % 2 ? 0.12 : 0),
      ],
      rotation: [
        Math.sin(index * 1.3) * 0.045,
        Math.sin(index * 1.9) * 0.12,
        Math.sin(index * 2.7) * 0.035,
      ],
    }
  })

  const cameraZ = mobile
    ? total > 6 ? 12.5 : total > 3 ? 11 : total === 3 ? 10.8 : 9.5
    : total > 6 ? 10.4 : 9.5

  return { layouts, mobile, cameraZ, columns }
}

function usePhotoTexture(url, onImageStatus) {
  const [texture, setTexture] = useState(null)
  const { gl } = useThree()

  useEffect(() => {
    let active = true
    let requestedTexture
    let loadedTexture

    onImageStatus(url, 'loading')

    try {
      const loader = new TextureLoader()
      requestedTexture = loader.load(
        url,
        (loaded) => {
          loadedTexture = loaded
          if (!active) {
            loaded.dispose()
            return
          }

          loaded.colorSpace = SRGBColorSpace
          loaded.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
          loaded.needsUpdate = true
          setTexture(loaded)
          onImageStatus(url, 'loaded')
        },
        undefined,
        () => {
          if (active) {
            setTexture(null)
            onImageStatus(url, 'error')
          }
        },
      )
    } catch {
      onImageStatus(url, 'error')
    }

    return () => {
      active = false
      requestedTexture?.dispose()
      if (loadedTexture && loadedTexture !== requestedTexture) {
        loadedTexture.dispose()
      }
    }
  }, [gl, onImageStatus, url])

  return texture
}

function PhotoCard({
  photo,
  index,
  layout,
  orbitRef,
  selected,
  anotherSelected,
  hovered,
  mobile,
  reducedMotion,
  onSelect,
  onHover,
  onImageStatus,
}) {
  const cardRef = useRef()
  const targetPosition = useMemo(() => new Vector3(), [])
  const targetScale = useMemo(() => new Vector3(1, 1, 1), [])
  const texture = usePhotoTexture(photo.url, onImageStatus)

  const imageSize = useMemo(() => {
    const maxWidth = layout.width * 0.84
    const maxHeight = layout.height * 0.67
    const aspect = texture?.image?.width && texture?.image?.height
      ? texture.image.width / texture.image.height
      : maxWidth / maxHeight

    if (aspect >= maxWidth / maxHeight) {
      return [maxWidth, maxWidth / aspect]
    }
    return [maxHeight * aspect, maxHeight]
  }, [layout.height, layout.width, texture])

  useFrame((state, frameDelta) => {
    if (!cardRef.current) return

    const delta = Math.min(frameDelta, 0.05)
    const [baseX, baseY, baseZ] = layout.position
    const phase = state.clock.elapsedTime * (0.34 + index * 0.035) + index * 1.8
    const floatY = reducedMotion ? 0 : Math.sin(phase) * 0.075
    const floatX = reducedMotion ? 0 : Math.cos(phase * 0.8) * 0.035
    const floatZ = reducedMotion ? 0 : Math.sin(phase * 0.65) * 0.045

    if (selected && orbitRef.current) {
      targetPosition.set(0, 0, mobile ? 2.15 : 2.05)
      orbitRef.current.worldToLocal(targetPosition)
      targetScale.setScalar(mobile ? 1.5 : 1.16)
    } else {
      targetPosition.set(
        baseX + floatX,
        baseY + floatY,
        baseZ + floatZ + (anotherSelected ? -1.25 : hovered ? 0.35 : 0),
      )
      targetScale.setScalar(anotherSelected ? 0.7 : hovered ? (mobile ? 5.00 : 1.045) : 1)
    }

    const easing = reducedMotion ? 1 : 1 - Math.exp(-8 * delta)
    cardRef.current.position.lerp(targetPosition, easing)
    cardRef.current.scale.lerp(targetScale, easing)

    const rootRotation = orbitRef.current?.rotation
    const targetRotationX = selected ? -(rootRotation?.x ?? 0) : layout.rotation[0] + floatY * 0.16
    const targetRotationY = selected ? -(rootRotation?.y ?? 0) : layout.rotation[1]
    const targetRotationZ = selected ? 0 : layout.rotation[2] + floatX * 0.12
    if (reducedMotion) {
      cardRef.current.rotation.set(targetRotationX, targetRotationY, targetRotationZ)
    } else {
      cardRef.current.rotation.x = MathUtils.damp(cardRef.current.rotation.x, targetRotationX, 7, delta)
      cardRef.current.rotation.y = MathUtils.damp(cardRef.current.rotation.y, targetRotationY, 7, delta)
      cardRef.current.rotation.z = MathUtils.damp(cardRef.current.rotation.z, targetRotationZ, 7, delta)
    }
  })

  const imageY = layout.height * 0.105
  const imageZ = CARD_DEPTH / 2 + 0.02

  return (
    <group
      ref={cardRef}
      position={layout.position}
      rotation={layout.rotation}
      onClick={(event) => {
        if ((event.delta ?? 0) > 8) return
        event.stopPropagation()
        onSelect(index)
      }}
      onPointerOver={() => onHover(index)}
      onPointerOut={() => onHover(null)}
    >
      <RoundedBox
        args={[layout.width + 0.055, layout.height + 0.055, CARD_DEPTH]}
        radius={0.09}
        smoothness={4}
        position={[0, 0, -0.025]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={EVERLY_PALETTE.coral}
          roughness={0.48}
          metalness={0.02}
        />
      </RoundedBox>

      <RoundedBox
        args={[layout.width, layout.height, CARD_DEPTH]}
        radius={0.09}
        smoothness={5}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={EVERLY_PALETTE.ivory}
          roughness={0.38}
          metalness={0.015}
          clearcoat={0.28}
          clearcoatRoughness={0.34}
          emissive={selected ? EVERLY_PALETTE.peach : EVERLY_PALETTE.ivory}
          emissiveIntensity={selected ? 0.16 : hovered ? 0.045 : 0.008}
        />
      </RoundedBox>

      <RoundedBox
        args={[layout.width * 0.88, layout.height * 0.7, 0.018]}
        radius={0.035}
        smoothness={4}
        position={[0, imageY, CARD_DEPTH / 2 + 0.003]}
      >
        <meshBasicMaterial color={EVERLY_PALETTE.softPink} />
      </RoundedBox>

      {texture ? (
        <mesh position={[0, imageY, imageZ]}>
          <planeGeometry args={imageSize} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      ) : (
        <group position={[0, imageY, imageZ]}>
          <mesh>
            <planeGeometry args={[layout.width * 0.8, layout.height * 0.64]} />
            <meshBasicMaterial color={EVERLY_PALETTE.softPink} />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <ringGeometry args={[0.085, 0.105, 32]} />
            <meshBasicMaterial
              color={EVERLY_PALETTE.coral}
              transparent
              opacity={0.82}
            />
          </mesh>
        </group>
      )}

      <Text
        position={[0, -layout.height * 0.36, CARD_DEPTH / 2 + 0.018]}
        fontSize={Math.min(0.105, layout.width * 0.067)}
        color={EVERLY_PALETTE.readableInk}
        anchorX="center"
        anchorY="middle"
        maxWidth={layout.width * 0.84}
        textAlign="center"
        overflowWrap="break-word"
      >
        {photo.caption || 'A moment to remember'}
      </Text>

      <mesh position={[0, -layout.height * 0.445, CARD_DEPTH / 2 + 0.02]}>
        <circleGeometry args={[0.024, 20]} />
        <meshBasicMaterial color={EVERLY_PALETTE.coral} />
      </mesh>
    </group>
  )
}

function CrystalHeart({ mobile, reducedMotion }) {
  const groupRef = useRef()
  const heartGeometry = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(0, 0.52)
    shape.bezierCurveTo(-1.08, 1.28, -1.28, 0.1, 0, -0.88)
    shape.bezierCurveTo(1.28, 0.1, 1.08, 1.28, 0, 0.52)

    return new ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.055,
      curveSegments: 18,
    })
  }, [])

  useEffect(() => () => heartGeometry.dispose(), [heartGeometry])

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return
    groupRef.current.rotation.y += delta * 0.12
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.22) * 0.035
  })

  return (
    <group
      ref={groupRef}
      position={[0, -0.06, -2.6]}
      scale={mobile ? 0.46 : 0.55}
    >
      <mesh scale={1.32}>
        <sphereGeometry args={[1, 24, 20]} />
        <meshBasicMaterial
          color={EVERLY_PALETTE.peach}
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
      <mesh
        geometry={heartGeometry}
        castShadow
      >
        <meshPhysicalMaterial
          color={EVERLY_PALETTE.blush}
          roughness={0.18}
          metalness={0.08}
          transmission={0.48}
          thickness={0.42}
          clearcoat={0.9}
          clearcoatRoughness={0.14}
          emissive={EVERLY_PALETTE.peach}
          emissiveIntensity={0.11}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.7, 0.2, 0.1]}>
        <torusGeometry args={[1.42, 0.012, 8, 72]} />
        <meshStandardMaterial
          color={EVERLY_PALETTE.skySage}
          emissive={EVERLY_PALETTE.sage}
          emissiveIntensity={0.32}
          roughness={0.3}
          metalness={0.24}
          transparent
          opacity={0.72}
        />
      </mesh>
    </group>
  )
}

function GalleryScene({
  photos,
  autoRotate,
  selectedIndex,
  reducedMotion,
  onSelect,
  onImageStatus,
}) {
  const orbitRef = useRef()
  const parallaxRef = useRef()
  const dragging = useRef({
    active: false,
    pointerId: null,
    x: 0,
    y: 0,
    target: null,
  })
  const velocity = useRef(0)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const { camera, pointer, size } = useThree()
  const composition = useMemo(
    () => getComposition(photos.length, size.width),
    [photos.length, size.width],
  )

  useEffect(() => {
    camera.position.set(0, 0, composition.cameraZ)
    camera.fov = composition.mobile ? 46 : 42
    camera.updateProjectionMatrix()
  }, [camera, composition.cameraZ, composition.mobile])

  const handlePointerDown = (event) => {
    if (selectedIndex !== null || (event.button !== 0 && event.pointerType !== 'touch')) return

    dragging.current = {
      active: true,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      target: event.target,
    }
    velocity.current = 0
    event.target.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const drag = dragging.current
    if (!drag.active || drag.pointerId !== event.pointerId || !orbitRef.current) return

    const deltaX = event.clientX - drag.x
    const deltaY = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY

    orbitRef.current.rotation.y += deltaX * 0.0042
    orbitRef.current.rotation.x = MathUtils.clamp(
      orbitRef.current.rotation.x + deltaY * 0.0022,
      -0.34,
      0.34,
    )
    velocity.current = deltaX * 0.00048
  }

  const handlePointerUp = (event) => {
    const drag = dragging.current
    if (!drag.active || drag.pointerId !== event.pointerId) return

    if (drag.target?.hasPointerCapture?.(event.pointerId)) {
      drag.target.releasePointerCapture(event.pointerId)
    }
    dragging.current = {
      active: false,
      pointerId: null,
      x: 0,
      y: 0,
      target: null,
    }
  }

  useFrame((_, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05)
    if (orbitRef.current) {
      if (selectedIndex !== null) {
        velocity.current = 0
        const returnRate = reducedMotion ? 100 : 1.4
        orbitRef.current.rotation.x = MathUtils.damp(orbitRef.current.rotation.x, 0, returnRate, delta)
        orbitRef.current.rotation.y = MathUtils.damp(orbitRef.current.rotation.y, 0, returnRate, delta)
      } else if (!dragging.current.active) {
        if (autoRotate && !reducedMotion) {
          orbitRef.current.rotation.y += delta * 0.038
        }
        orbitRef.current.rotation.y += velocity.current
        velocity.current *= Math.exp(-4.2 * delta)
        if (Math.abs(velocity.current) < 0.00001) velocity.current = 0
      }
    }

    if (parallaxRef.current) {
      const parallax = reducedMotion ? 0 : 0.1
      parallaxRef.current.position.x = MathUtils.damp(
        parallaxRef.current.position.x,
        pointer.x * parallax,
        3,
        delta,
      )
      parallaxRef.current.position.y = MathUtils.damp(
        parallaxRef.current.position.y,
        pointer.y * parallax * 0.65,
        3,
        delta,
      )
    }

  })

  const layouts = composition.layouts
  const trails = useMemo(() => {
    const rows = new Map()
    layouts.forEach((layout) => {
      const row = rows.get(layout.row) ?? []
      row.push(layout.position)
      rows.set(layout.row, row)
    })
    return [...rows.values()]
      .filter((row) => row.length > 1)
      .map((row) => row.map(([x, y, z]) => [x, y, z - 0.9]))
  }, [layouts])

  return (
    <>
      <fog attach="fog" args={[EVERLY_PALETTE.softPink, 13, 27]} />
      <ambientLight color={EVERLY_PALETTE.ivory} intensity={0.78} />
      <hemisphereLight
        args={[EVERLY_PALETTE.blush, EVERLY_PALETTE.sage, 0.82]}
      />
      <directionalLight
        position={[-3.5, 6, 7]}
        color={EVERLY_PALETTE.peach}
        intensity={2.25}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <pointLight
        position={[0, -0.3, -1.5]}
        color={EVERLY_PALETTE.coral}
        intensity={1.5}
        distance={7}
        decay={2}
      />
      <pointLight
        position={[-4, 2, -2]}
        color={EVERLY_PALETTE.skySage}
        intensity={0.9}
        distance={9}
        decay={2}
      />

      {!reducedMotion && (
        <>
          <Sparkles
            count={28}
            scale={[11, 7, 8]}
            size={1.35}
            speed={0.12}
            opacity={0.38}
            color={EVERLY_PALETTE.peach}
          />
          <Sparkles
            count={14}
            scale={[8, 5, 6]}
            size={1.1}
            speed={0.08}
            opacity={0.27}
            color={EVERLY_PALETTE.sage}
          />
        </>
      )}

      <group ref={parallaxRef}>
        <group
          ref={orbitRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={(event) => {
            if ((event.delta ?? 0) < 8) onSelect(null)
          }}
        >
          <mesh position={[0, 0, -5.5]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <meshBasicMaterial
              transparent
              opacity={0}
              colorWrite={false}
              depthWrite={false}
            />
          </mesh>

          {trails.map((points, index) => (
            <Line
              key={`memory-trail-${index}`}
              points={points}
              color={index % 2 === 0 ? EVERLY_PALETTE.peach : EVERLY_PALETTE.skySage}
              lineWidth={0.8}
              transparent
              opacity={0.38}
              depthWrite={false}
            />
          ))}

          <CrystalHeart mobile={composition.mobile} reducedMotion={reducedMotion} />

          {photos.map((photo, index) => (
            <PhotoCard
              key={`${photo.url}-${index}`}
              photo={photo}
              index={index}
              layout={layouts[index]}
              orbitRef={orbitRef}
              selected={selectedIndex === index}
              anotherSelected={selectedIndex !== null && selectedIndex !== index}
              hovered={hoveredIndex === index}
              mobile={composition.mobile}
              reducedMotion={reducedMotion}
              onSelect={(nextIndex) => onSelect(selectedIndex === nextIndex ? null : nextIndex)}
              onHover={setHoveredIndex}
              onImageStatus={onImageStatus}
            />
          ))}
        </group>
      </group>
    </>
  )
}

export default function PhotoOrbit3D({
  photos = [],
  autoRotate = true,
  className = '',
}) {
  const normalizedPhotos = useMemo(() => {
    if (!Array.isArray(photos)) return []

    return photos
      .slice(0, 10)
      .map((photo) => {
        if (typeof photo === 'string') {
          return { url: photo.trim(), caption: '' }
        }

        return {
          url: typeof photo?.url === 'string' ? photo.url.trim() : '',
          caption: typeof photo?.caption === 'string' ? photo.caption.trim() : '',
        }
      })
      .filter((photo) => photo.url.length > 0)
  }, [photos])
  const photosKey = JSON.stringify(normalizedPhotos.map((photo) => photo.url))
  const [selection, setSelection] = useState({ photosKey: '', index: null })
  const selectedIndex = selection.photosKey === photosKey ? selection.index : null
  const [imageStatuses, setImageStatuses] = useState({})
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined'
      && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
  )

  const selectPhoto = useCallback((index) => {
    setSelection({ photosKey, index })
  }, [photosKey])

  const handleImageStatus = useCallback((url, status) => {
    setImageStatuses((previous) => (
      previous[url] === status ? previous : { ...previous, [url]: status }
    ))
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mediaQuery) return undefined
    const updatePreference = () => setReducedMotion(mediaQuery.matches)
    mediaQuery.addEventListener?.('change', updatePreference)
    return () => mediaQuery.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    if (selectedIndex === null) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') selectPhoto(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, selectPhoto])

  const selectedPhoto = selectedIndex === null ? null : normalizedPhotos[selectedIndex]
  const selectedFailed = selectedPhoto && imageStatuses[selectedPhoto.url] === 'error'
  const paletteVariables = {
    '--everly-peach': EVERLY_PALETTE.peach,
    '--everly-blush': EVERLY_PALETTE.blush,
    '--everly-soft-pink': EVERLY_PALETTE.softPink,
    '--everly-ivory': EVERLY_PALETTE.ivory,
    '--everly-sage': EVERLY_PALETTE.sage,
    '--everly-sky-sage': EVERLY_PALETTE.skySage,
    '--everly-coral': EVERLY_PALETTE.coral,
    '--everly-taupe': EVERLY_PALETTE.taupe,
    '--everly-ink': EVERLY_PALETTE.readableInk,
  }

  if (normalizedPhotos.length === 0) {
    return (
      <div
        style={paletteVariables}
        className={`grid min-h-[320px] place-items-center rounded-[2rem] border border-[var(--everly-coral)]/40 bg-gradient-to-br from-[var(--everly-ivory)] via-[var(--everly-soft-pink)] to-[var(--everly-sage)] px-8 text-center text-[var(--everly-ink)] shadow-[0_18px_48px_-20px_var(--everly-taupe)] ${className}`}
      >
        <div>
          <p className="font-serif text-2xl">A little space for your memories</p>
          <p className="mt-2 text-sm text-[var(--everly-ink)]/75">
            Add at least one photograph to begin.
          </p>
        </div>
      </div>
    )
  }

  const loadingCount = normalizedPhotos.filter(
    (photo) => imageStatuses[photo.url] === 'loading',
  ).length

  return (
    <section
      style={paletteVariables}
      className={`relative isolate h-[620px] min-h-[560px] w-full select-none touch-none overflow-hidden rounded-[2rem] border border-[var(--everly-coral)]/40 bg-[radial-gradient(ellipse_at_50%_42%,var(--everly-ivory)_0%,var(--everly-soft-pink)_42%,var(--everly-sage)_100%)] shadow-[0_24px_70px_-20px_var(--everly-taupe)] sm:h-[680px] lg:h-[760px] ${className}`}
      aria-label="Interactive 3D photo album"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,var(--everly-blush)_0%,transparent_54%)] opacity-55" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-5 sm:p-8">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[var(--everly-ink)]/65 sm:text-[10px]">
            Everly · a keepsake
          </p>
          <h2 className="mt-2 font-serif text-2xl tracking-wide text-[var(--everly-ink)] sm:text-3xl">
            Our little universe
          </h2>
        </div>
        <span className="rounded-full border border-[var(--everly-taupe)]/45 bg-[var(--everly-ivory)]/70 px-3 py-1.5 text-[9px] font-semibold tracking-[0.18em] text-[var(--everly-ink)] backdrop-blur-md sm:px-4 sm:text-[10px]">
          {normalizedPhotos.length} {normalizedPhotos.length === 1 ? 'MEMORY' : 'MEMORIES'}
        </span>
      </div>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9.5], fov: 42, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        }}
        className="!absolute inset-0"
      >
        <GalleryScene
          photos={normalizedPhotos}
          autoRotate={autoRotate}
          selectedIndex={selectedIndex}
          reducedMotion={reducedMotion}
          onSelect={selectPhoto}
          onImageStatus={handleImageStatus}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 pb-5 sm:px-8 sm:pb-7">
        {selectedPhoto ? (
          <div
            className="mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl border border-[var(--everly-coral)]/35 bg-[var(--everly-ivory)]/85 px-4 py-3 shadow-[0_10px_28px_-12px_var(--everly-taupe)] backdrop-blur-xl sm:px-5"
            aria-live="polite"
          >
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--everly-ink)]/60">
                Memory {selectedIndex + 1} of {normalizedPhotos.length}
              </p>
              <p className="mt-1 truncate font-serif text-base text-[var(--everly-ink)] sm:text-lg">
                {selectedFailed
                  ? 'This photograph could not be loaded'
                  : selectedPhoto.caption || 'A moment to remember'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectPhoto(null)}
              className="pointer-events-auto grid size-10 shrink-0 place-items-center rounded-full border border-[var(--everly-taupe)]/45 bg-[var(--everly-soft-pink)] text-xl leading-none text-[var(--everly-ink)] transition hover:bg-[var(--everly-blush)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--everly-coral)] motion-reduce:transition-none"
              aria-label="Close selected memory"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-[var(--everly-taupe)]/35 bg-[var(--everly-ivory)]/65 px-4 py-2 text-center text-[9px] font-medium tracking-[0.12em] text-[var(--everly-ink)]/75 shadow-md backdrop-blur-lg sm:text-[10px]">
            <span className="size-1.5 rounded-full bg-[var(--everly-coral)]" aria-hidden="true" />
            {loadingCount > 0 ? 'GATHERING YOUR MEMORIES' : 'DRAG TO WANDER · TAP A MEMORY'}
            <span className="size-1.5 rounded-full bg-[var(--everly-sky-sage)]" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  )
}
