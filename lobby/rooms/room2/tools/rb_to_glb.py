# Blender script: Rocketbox avatar FBX + Rocketbox animation FBXs -> one GLB.
# Usage:
#   blender -b --factory-startup -P rb_to_glb.py -- <avatar.fbx> <out.glb> <anim1.fbx> [anim2.fbx ...]
#
# Retargeting: the animation FBX's rest pose differs from the avatar's bind pose, so actions
# can't be shared directly. For each animation we scale the source rig to the avatar's size,
# copy every bone's WORLD rotation (and the root bone's world location) with constraints,
# and bake the result into a new action on the avatar rig (one NLA track per animation).
# Textures are downscaled to 1024 px and exported as JPEG; the mesh uses Draco.
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:]
avatar, out, anims = argv[0], argv[1], argv[2:]
TEX = 1024
STEP = 2            # 2프레임마다 키 (15fps 키 + 보간 — 굽는 시간·용량 절반)
MAX_FRAMES = 600    # 30fps 기준 20초
REF_PELVIS = {"m": 0.895, "f": 0.919}   # Rocketbox 성인 남/여 골반 높이(m) — 동작 파일 기준 키

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path, use_anim=True, ignore_leaf_bones=True)
    return [o for o in bpy.data.objects if o not in before]

def pelvis_height(arm):
    """World-space height of the pelvis bone in rest pose."""
    b = arm.data.bones.get("Bip01 Pelvis") or arm.data.bones[0]
    return (arm.matrix_world @ b.head_local).z

objs = import_fbx(avatar)
arm = next(o for o in objs if o.type == "ARMATURE")
arm.name = "Rig"
if arm.animation_data:
    arm.animation_data.action = None
arm.data.pose_position = "REST"; bpy.context.view_layer.update()
h_avatar = pelvis_height(arm)
arm.data.pose_position = "POSE"
root_bone = arm.data.bones[0].name     # top of the hierarchy (Bip01 or Bip01 Pelvis)
print("AVATAR root", root_bone, "pelvis h", round(h_avatar, 3))

for path in anims:
    name = os.path.splitext(os.path.basename(path))[0].replace(".max", "")
    new = import_fbx(path)
    src = next(o for o in new if o.type == "ARMATURE")
    act = src.animation_data.action
    f0, f1 = int(act.frame_range[0]), int(act.frame_range[1])

    # Match sizes so the root moves the right amount (child vs adult).
    # The anim files' rest poses vary (sitting clips are lower), so use a fixed reference
    # pelvis height per animation set: m_ = adult male, f_ = adult female.
    ratio = h_avatar / (REF_PELVIS["f"] if name.startswith("f_") else REF_PELVIS["m"])
    src.scale = [s * ratio for s in src.scale]
    src.location = src.location * ratio
    bpy.context.view_layer.update()

    cons = []
    missing = 0
    for pb in arm.pose.bones:
        sname = pb.name.replace("Bip02", "Bip01")      # child avatars use Bip02, the clips use Bip01
        if sname not in src.pose.bones:
            missing += 1
            continue
        c = pb.constraints.new("COPY_ROTATION")
        c.target, c.subtarget = src, sname
        c.target_space = c.owner_space = "WORLD"
        cons.append((pb, c))
        if pb.name == root_bone:
            c2 = pb.constraints.new("COPY_LOCATION")
            c2.target, c2.subtarget = src, sname
            c2.target_space = c2.owner_space = "WORLD"
            cons.append((pb, c2))

    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    bpy.ops.pose.select_all(action="SELECT")
    if not arm.animation_data:
        arm.animation_data_create()
    arm.animation_data.action = None
    f1 = min(f1, f0 + MAX_FRAMES)          # 긴 대기 동작은 앞부분만 (루프로 재생)
    bpy.ops.nla.bake(frame_start=f0, frame_end=f1, step=STEP, only_selected=False, visual_keying=True,
                     clear_constraints=False, use_current_action=False, bake_types={"POSE"})
    bpy.ops.object.mode_set(mode="OBJECT")

    baked = arm.animation_data.action
    baked.name = name
    baked.use_fake_user = True
    arm.animation_data.action = None
    track = arm.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, f0, baked)
    track.mute = True
    for pb, c in cons:
        pb.constraints.remove(c)
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    print("ANIM", name, "frames", (f0, f1), "ratio", round(ratio, 3), "unmatched bones", missing)

# Reset to rest so the exported bind pose is clean.
for pb in arm.pose.bones:
    pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1)

for img in bpy.data.images:
    if img.size[0] > TEX:
        img.scale(TEX, TEX)

for mat in bpy.data.materials:
    nt = mat.node_tree
    if not nt:
        continue
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf:
        continue
    bsdf.inputs["Roughness"].default_value = 0.6
    for n in nt.nodes:
        if n.type == "TEX_IMAGE" and n.image and "opacity" in n.image.name.lower():
            nt.links.new(n.outputs["Color"], bsdf.inputs["Alpha"])

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format="GLB",
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_image_format="JPEG",
    export_jpeg_quality=85,
    export_draco_mesh_compression_enable=True,
    export_yup=True,
)
print("WROTE", out, os.path.getsize(out) // 1024, "KB")
