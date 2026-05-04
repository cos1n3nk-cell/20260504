let video;
let faceMesh;
let predictions = [];
let stars = [];
let options = { maxFaces: 1, refineLandmarks: true, flipHorizontal: false };

// --- 點位編號定義 ---
const faceOutline = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const lipsOuter = [409, 270, 269, 267, 0, 37, 39, 40, 185, 61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291];
const lipsInner = [76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 408, 304, 303, 302, 11, 72, 73, 74, 184];
const rightEyeOuter = [130, 247, 30, 29, 27, 28, 56, 190, 243, 112, 26, 22, 23, 24, 110, 25];
const rightEyeInner = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7];
const leftEyeOuter = [359, 467, 260, 259, 257, 258, 286, 414, 463, 341, 256, 252, 253, 254, 339, 255];
const leftEyeInner = [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249];

function preload() {
  faceMesh = ml5.faceMesh(options);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  // 擷取影像，大小設為 1/2 螢幕以提升效能，但會縮放到全螢幕顯示
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  faceMesh.detectStart(video, gotFaces);

  // 初始化星空
  for (let i = 0; i < 200; i++) {
    stars.push({ x: random(width), y: random(height), size: random(1, 3) });
  }
}

function gotFaces(results) {
  predictions = results;
}

function draw() {
  background(0);

  // 1. 繪製全螢幕的攝影機影像 (鏡像翻轉)
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();

  if (predictions.length > 0) {
    let face = predictions[0];

    // 2. 繪製黑色星空遮罩
    // 我們需要手動將 faceMesh 的座標點轉換為「畫布座標」並進行鏡像處理
    drawSpaceMask(face);

    // 3. 繪製霓虹輪廓線
    drawNeonLines(face);
  }
}

function drawSpaceMask(faceData) {
  push();
  fill(0); 
  noStroke();

  beginShape();
  // 外框：覆蓋全螢幕
  vertex(0, 0);
  vertex(width, 0);
  vertex(width, height);
  vertex(0, height);

  // 內框：挖洞 (將 faceMesh 座標映射到全螢幕並翻轉)
  beginContour();
  for (let i = 0; i < faceOutline.length; i++) {
    let pt = faceData.keypoints[faceOutline[i]];
    // 關鍵轉換：翻轉 X 軸以對應鏡像影像
    let screenX = map(pt.x, 0, video.width, width, 0); 
    let screenY = map(pt.y, 0, video.height, 0, height);
    vertex(screenX, screenY);
  }
  endContour();
  endShape(CLOSE);

  // 畫星星
  fill(255);
  for (let s of stars) {
    circle(s.x, s.y, s.size);
  }
  pop();
}

function drawNeonLines(face) {
  push();
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = 'red';
  stroke(255, 0, 0);
  strokeWeight(2);
  noFill();

  let allParts = [faceOutline, lipsOuter, lipsInner, rightEyeOuter, rightEyeInner, leftEyeOuter, leftEyeInner];
  for (let part of allParts) {
    beginShape();
    for (let idx of part) {
      let pt = face.keypoints[idx];
      let screenX = map(pt.x, 0, video.width, width, 0); 
      let screenY = map(pt.y, 0, video.height, 0, height);
      vertex(screenX, screenY);
    }
    endShape(CLOSE);
  }
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}