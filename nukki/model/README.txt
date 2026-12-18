isnet-general-use-int8.onnx

- 원본 모델: IS-Net (DIS, "Highly Accurate Dichotomous Image Segmentation")
  https://github.com/xuebinqin/DIS — Apache License 2.0
- ONNX 변환본: rembg의 isnet-general-use.onnx (https://github.com/danielgatis/rembg, MIT)
- 변경 사항: onnxruntime quantize_dynamic으로 가중치를 8비트(QUInt8)로 줄임 (178MB → 46MB).
  원본 대비 마스크 IoU 0.97~1.00 (테스트 이미지 4장 기준).
- 입력 1x3x1024x1024 (RGB/255 - 0.5), 출력 첫 번째 텐서를 최소-최대 정규화해 마스크로 씀.
