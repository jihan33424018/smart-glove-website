import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'

const FALLBACK_HAND_SIZE = { width: 0.1354, height: 0.2216 }
const FALLBACK_HAND_CENTER = { x: -0.014, y: 0.1108, z: -0.0068 }

const BONE_GROUPS = [
  {
    fingerIndex: 0,
    segments: [
      { bone: 'mixamorigRightHandThumb1', rx: -0.22, ry: -0.18, rz: -0.12 },
      {
        bone: 'mixamorigRightHandThumb2',
        companion: 'DEF_Thumb_MCP_volume',
        rx: -0.55,
        ry: 0,
        rz: -0.12
      },
      {
        bone: 'mixamorigRightHandThumb3',
        companion: 'DEF_Thumb_IP_volume',
        rx: -0.65,
        ry: 0,
        rz: -0.08
      }
    ]
  },
  {
    fingerIndex: 1,
    segments: [
      { bone: 'mixamorigRightHandIndex1', rx: -0.95, ry: 0, rz: 0 },
      {
        bone: 'mixamorigRightHandIndex2',
        companion: 'DEF_Index_PIP_volume',
        rx: -1.1,
        ry: 0,
        rz: 0
      },
      {
        bone: 'mixamorigRightHandIndex3',
        companion: 'DEF_Index_DIP_volume',
        rx: -0.7,
        ry: 0,
        rz: 0
      }
    ]
  },
  {
    fingerIndex: 2,
    segments: [
      { bone: 'mixamorigRightHandMiddle1', rx: -0.95, ry: 0, rz: 0 },
      {
        bone: 'mixamorigRightHandMiddle2',
        companion: 'DEF_Middle_PIP_volume',
        rx: -1.1,
        ry: 0,
        rz: 0
      },
      {
        bone: 'mixamorigRightHandMiddle3',
        companion: 'DEF_Middle_DIP_volume',
        rx: -0.7,
        ry: 0,
        rz: 0
      }
    ]
  },
  {
    fingerIndex: 3,
    segments: [
      { bone: 'mixamorigRightHandRing1', rx: -0.95, ry: 0, rz: 0 },
      {
        bone: 'mixamorigRightHandRing2',
        companion: 'DEF_Ring_PIP_volume',
        rx: -1.1,
        ry: 0,
        rz: 0
      },
      {
        bone: 'mixamorigRightHandRing3',
        companion: 'DEF_Ring_DIP_volume',
        rx: -0.7,
        ry: 0,
        rz: 0
      }
    ]
  },
  {
    fingerIndex: 4,
    segments: [
      { bone: 'mixamorigRightHandPinky1', rx: -0.95, ry: 0, rz: 0 },
      {
        bone: 'mixamorigRightHandPinky2',
        companion: 'DEF_Pinky_PIP_volume',
        rx: -1.1,
        ry: 0,
        rz: 0
      },
      {
        bone: 'mixamorigRightHandPinky3',
        companion: 'DEF_Pinky_DIP_volume',
        rx: -0.7,
        ry: 0,
        rz: 0
      }
    ]
  }
]

function normalizeBoneName(name) {
  return name ? name.replace(/:/g, '') : ''
}

function prepareHandScene(scene) {
  const clone = SkeletonUtils.clone(scene)
  clone.updateMatrixWorld(true)

  const bones = {}
  const restQuaternions = {}

  clone.traverse((child) => {
    const cleanName = normalizeBoneName(child.name)
    if (child.isBone || cleanName.startsWith('mixamorig') || cleanName.startsWith('DEF_')) {
      bones[cleanName] = child
      restQuaternions[cleanName] = child.quaternion.clone()
    }

    if (!child.isMesh || !child.material) return

    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material]

    const fixedMaterials = materials.map((mat) => {
      const next = mat.clone()
      // hand.glb assigns the peach baseColor texture as normalTexture, skewing shading normals
      if (next.name?.startsWith('Skin')) {
        next.normalMap = null
        next.roughness = 0.56
        next.metalness = 0.02
      }
      next.needsUpdate = true
      return next
    })

    child.material = Array.isArray(child.material)
      ? fixedMaterials
      : fixedMaterials[0]
    child.castShadow = true
    child.receiveShadow = true
  })

  const box = new THREE.Box3().setFromObject(clone)
  if (box.isEmpty()) {
    return {
      hand: clone,
      bones,
      restQuaternions,
      size: FALLBACK_HAND_SIZE,
      center: FALLBACK_HAND_CENTER
    }
  }

  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  return {
    hand: clone,
    bones,
    restQuaternions,
    size: { width: size.x, height: size.y },
    center: { x: center.x, y: center.y, z: center.z }
  }
}

function HandModel({ position, scale, mirrored = false, handData, flexValues }) {
  const { hand, bones, restQuaternions, center } = handData
  const currentFlex = useRef([0, 0, 0, 0, 0])
  const tempEuler = useMemo(() => new THREE.Euler(), [])
  const tempDeltaQuat = useMemo(() => new THREE.Quaternion(), [])
  const tempTargetQuat = useMemo(() => new THREE.Quaternion(), [])

  useFrame((_, delta) => {
    const smooth = 1 - Math.exp(-delta * 8)

    for (const group of BONE_GROUPS) {
      const target = flexValues[group.fingerIndex] ?? 0
      currentFlex.current[group.fingerIndex] = THREE.MathUtils.lerp(
        currentFlex.current[group.fingerIndex],
        target,
        smooth
      )
      const flex = currentFlex.current[group.fingerIndex]

      for (const seg of group.segments) {
        const bone = bones[seg.bone]
        const rest = restQuaternions[seg.bone]
        if (!bone || !rest) continue

        tempEuler.set(seg.rx * flex, seg.ry * flex, seg.rz * flex)
        tempDeltaQuat.setFromEuler(tempEuler)
        tempTargetQuat.copy(rest).multiply(tempDeltaQuat)
        bone.quaternion.copy(tempTargetQuat)

        if (seg.companion) {
          const companionBone = bones[seg.companion]
          const companionRest = restQuaternions[seg.companion]
          if (companionBone && companionRest) {
            tempEuler.set(
              seg.rx * flex * 0.5,
              seg.ry * flex * 0.5,
              seg.rz * flex * 0.5
            )
            tempDeltaQuat.setFromEuler(tempEuler)
            tempTargetQuat.copy(companionRest).multiply(tempDeltaQuat)
            companionBone.quaternion.copy(tempTargetQuat)
          }
        }
      }
    }
  })

  return (
    <group
      position={position}
      rotation={[
        0.05,
        mirrored ? 0.2 : -0.2,
        mirrored ? 0.03 : -0.03
      ]}
      scale={[mirrored ? -scale : scale, scale, scale]}
    >
      <primitive
        object={hand}
        position={[-center.x, -center.y, -center.z]}
      />
    </group>
  )
}

function HandsStage({ leftFlex, rightFlex }) {
  const { scene } = useGLTF('/models/hand.glb')
  const { viewport } = useThree()

  const leftHandData = useMemo(() => prepareHandScene(scene), [scene])
  const rightHandData = useMemo(() => prepareHandScene(scene), [scene])

  const { width: handW, height: handH } = rightHandData.size

  // Keep both hands large while leaving space below for the Kiri/Kanan labels
  const maxScaleByHeight = (viewport.height * 0.77) / handH
  const maxScaleByWidth = (viewport.width * 0.88) / (2.55 * handW)
  const scale = Math.min(maxScaleByHeight, maxScaleByWidth)

  const renderedHandW = handW * scale
  const renderedHandH = handH * scale
  const handY = viewport.height * 0.035
  const labelY =
    handY - renderedHandH / 2 - Math.max(0.45, viewport.height * 0.052)

  const desiredGap = Math.max(
    renderedHandW * 0.58,
    Math.min(renderedHandW * 0.82, viewport.width * 0.2)
  )
  const maxCenterOffset = Math.max(
    renderedHandW * 0.52,
    (viewport.width * 0.92 - renderedHandW) / 2
  )
  const xOffset = Math.min(
    (renderedHandW + desiredGap) / 2,
    maxCenterOffset
  )

  return (
    <>
      <HandModel
        position={[-xOffset, handY, 0]}
        scale={scale}
        mirrored
        handData={leftHandData}
        flexValues={leftFlex}
      />

      <Html position={[-xOffset, labelY, 0]} center>
        <div className="hand-label">Tangan Kiri</div>
      </Html>

      <HandModel
        position={[xOffset, handY, 0]}
        scale={scale}
        handData={rightHandData}
        flexValues={rightFlex}
      />

      <Html position={[xOffset, labelY, 0]} center>
        <div className="hand-label">Tangan Kanan</div>
      </Html>
    </>
  )
}

useGLTF.preload('/models/hand.glb')

export function HandScene({ leftFlex, rightFlex, controlsRef }) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 18],
        fov: 35
      }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
    >
      <hemisphereLight args={['#f5f7ff', '#2b3252', 1.1]} />

      <directionalLight
        position={[4, 6, 9]}
        intensity={1.5}
        color="#fff6ee"
      />

      <directionalLight
        position={[-6, 3, 6]}
        intensity={0.75}
        color="#dce4ff"
      />

      <directionalLight
        position={[0, -3, -6]}
        intensity={0.55}
        color="#93a5ff"
      />

      <Suspense fallback={null}>
        <HandsStage leftFlex={leftFlex} rightFlex={rightFlex} />
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(2 * Math.PI) / 3}
      />
    </Canvas>
  )
}
