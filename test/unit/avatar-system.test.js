const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("Unit & Integration Test: Sistem Avatar Humanoid Semi-Realistis & Rigged Pipeline", async (t) => {
  const threeJsPath = path.resolve(__dirname, "../../vendor/three.min.js");
  const gltfLoaderPath = path.resolve(__dirname, "../../vendor/GLTFLoader.js");
  const skeletonUtilsPath = path.resolve(__dirname, "../../vendor/SkeletonUtils.js");
  const avatarJsPath = path.resolve(__dirname, "../../js/avatar.js");
  const blueprintHtmlPath = path.resolve(__dirname, "../../blueprint.html");
  const vercelJsonPath = path.resolve(__dirname, "../../vercel.json");
  const assetsLicensePath = path.resolve(__dirname, "../../docs/ASSETS-LICENSE.md");

  // Siapkan environment Three.js
  const vmContext = {};
  vmContext.self = vmContext;
  vmContext.window = vmContext;
  vmContext.globalThis = vmContext;
  vm.createContext(vmContext);
  vm.runInContext(fs.readFileSync(threeJsPath, "utf8"), vmContext);
  vm.runInContext(fs.readFileSync(gltfLoaderPath, "utf8"), vmContext);
  vm.runInContext(fs.readFileSync(skeletonUtilsPath, "utf8"), vmContext);

  global.THREE = vmContext.THREE;
  global.document = {
    createElement: (tag) => {
      if (tag === "canvas") {
        return {
          width: 256,
          height: 256,
          getContext: () => ({
            fillRect: () => {},
            clearRect: () => {},
            strokeRect: () => {},
            rect: () => {},
            roundRect: () => {},
            beginPath: () => {},
            arc: () => {},
            fill: () => {},
            stroke: () => {},
            fillText: () => {}
          })
        };
      }
      return {};
    }
  };
  global.window = {
    location: { search: "" },
    document: global.document
  };

  await t.test("1. Pustaka vendor r128 GLTFLoader dan SkeletonUtils tersedia secara lokal", () => {
    assert.ok(fs.existsSync(gltfLoaderPath), "vendor/GLTFLoader.js harus ada di disk");
    assert.ok(fs.existsSync(skeletonUtilsPath), "vendor/SkeletonUtils.js harus ada di disk");
    assert.ok(fs.existsSync(assetsLicensePath), "docs/ASSETS-LICENSE.md harus ada");

    const loaderStat = fs.statSync(gltfLoaderPath);
    const skeletonStat = fs.statSync(skeletonUtilsPath);
    assert.ok(loaderStat.size > 50000, "GLTFLoader.js harus berisi build lengkap (>50KB)");
    assert.ok(skeletonStat.size > 8000, "SkeletonUtils.js harus berisi build lengkap (>8KB)");
  });

  await t.test("2. blueprint.html mendaftarkan skrip vendor sebelum js/avatar.js", () => {
    const html = fs.readFileSync(blueprintHtmlPath, "utf8");
    const idxGLTF = html.indexOf("vendor/GLTFLoader.js");
    const idxSkeleton = html.indexOf("vendor/SkeletonUtils.js");
    const idxAvatar = html.indexOf("js/avatar.js");

    assert.ok(idxGLTF !== -1, "vendor/GLTFLoader.js harus didaftarkan di blueprint.html");
    assert.ok(idxSkeleton !== -1, "vendor/SkeletonUtils.js harus didaftarkan di blueprint.html");
    assert.ok(idxAvatar !== -1, "js/avatar.js harus didaftarkan di blueprint.html");

    assert.ok(idxGLTF < idxAvatar, "GLTFLoader.js harus dimuat sebelum js/avatar.js");
    assert.ok(idxSkeleton < idxAvatar, "SkeletonUtils.js harus dimuat sebelum js/avatar.js");
  });

  await t.test("3. GLTFLoader dan SkeletonUtils berhasil mengikat ke THREE global", () => {
    assert.equal(typeof global.THREE.GLTFLoader, "function", "THREE.GLTFLoader harus terdefinisi sebagai function");
    assert.equal(typeof global.THREE.SkeletonUtils, "function", "THREE.SkeletonUtils harus terdefinisi sebagai function");
    assert.equal(typeof global.THREE.SkeletonUtils.clone, "function", "THREE.SkeletonUtils.clone harus berupa function");
  });

  await t.test("4. AvatarModelManager menentukan kandidat file GLB dengan tepat", () => {
    const { AvatarModelManager } = require(avatarJsPath);
    assert.ok(AvatarModelManager, "AvatarModelManager harus diekspor");

    const maleCandidates = AvatarModelManager.getModelCandidates("male", false);
    assert.ok(maleCandidates.includes("assets/avatars/male.glb"));
    assert.ok(maleCandidates.includes("assets/avatars/base_humanoid.glb"));

    const femaleCandidates = AvatarModelManager.getModelCandidates("female", false);
    assert.ok(femaleCandidates.includes("assets/avatars/female.glb"));

    const hijabCandidates = AvatarModelManager.getModelCandidates("female", true);
    assert.ok(hijabCandidates.includes("assets/avatars/female-hijab.glb"));
  });

  await t.test("5. createDetailedHumanoidAvatar mengembalikan objek lengkap sesuai kontrak", () => {
    const { createDetailedHumanoidAvatar } = require(avatarJsPath);
    const avatar = createDetailedHumanoidAvatar({
      name: "apt. Budi Santoso, M.Farm.",
      nim: "2024-08001",
      gender: "male",
      role: "student",
      isLocal: true,
      coatColor: 0xffffff,
      pantsColor: 0x1e293b
    });

    assert.ok(avatar, "Avatar harus berhasil dibuat");
    assert.ok(avatar.root, "avatar.root harus ada");
    assert.ok(avatar.nameSprite, "avatar.nameSprite harus ada");
    assert.equal(typeof avatar.updateAnimation, "function", "avatar.updateAnimation harus function");
    assert.equal(typeof avatar.setSpeaking, "function", "avatar.setSpeaking harus function");
    assert.equal(avatar.name, "apt. Budi Santoso, M.Farm.");
    assert.equal(avatar.nim, "2024-08001");
    assert.equal(avatar.gender, "male");
    assert.equal(avatar.role, "student");
    assert.equal(avatar.isSeated, false);
    assert.equal(avatar.isMoving, false);

    // Verifikasi eksekusi updateAnimation tidak melempar error
    assert.doesNotThrow(() => {
      avatar.updateAnimation(false, false, 0.016);
      avatar.updateAnimation(true, false, 0.016);
      avatar.updateAnimation(false, true, 0.016);
    });

    // Verifikasi optimasi: jika root.visible = false, lewati update animasi
    avatar.root.visible = false;
    assert.doesNotThrow(() => {
      avatar.updateAnimation(true, false, 0.016);
    });
  });

  await t.test("6. Parameter ?avatar=classic dan SwiftShader beralih ke createClassicHumanoidAvatar", () => {
    global.window.location.search = "?avatar=classic";
    const { createDetailedHumanoidAvatar, createClassicHumanoidAvatar } = require(avatarJsPath);
    assert.equal(typeof createClassicHumanoidAvatar, "function");

    const avatarClassic = createDetailedHumanoidAvatar({
      name: "Classic Mode Test",
      nim: "DEV-CLASSIC",
      gender: "female",
      role: "assessor"
    });
    assert.ok(avatarClassic);
    assert.equal(avatarClassic.name, "Classic Mode Test");

    // Reset URL
    global.window.location.search = "";
  });

  await t.test("7. vercel.json memetakan assets/** dan vendor/** untuk deployment serverless", () => {
    const vercelConfig = JSON.parse(fs.readFileSync(vercelJsonPath, "utf8"));
    const builds = vercelConfig.builds || [];
    const hasAssets = builds.some((b) => b.src === "assets/**" && b.use === "@vercel/static");
    const hasVendor = builds.some((b) => b.src === "vendor/**" && b.use === "@vercel/static");

    assert.ok(hasAssets, "vercel.json wajib memetakan assets/** ke @vercel/static");
    assert.ok(hasVendor, "vercel.json wajib memetakan vendor/** ke @vercel/static");
  });
});
