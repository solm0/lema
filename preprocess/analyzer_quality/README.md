# Analyzer quality gate

Android 분석 결과가 기존 Electron 언어팩 데이터와 얼마나 호환되는지 언어에 관계없이 비교한다.
비교기는 모델을 직접 실행하지 않는다. Electron/기존 파이프라인과 Android가 같은 표본을 각각
분석해 JSONL로 내보내면 이 도구가 공통 지표를 계산한다. 모델 실행을 분리했기 때문에 OpenNLP,
Stanza, Classla, Kiwi 등 서로 다른 런타임에도 같은 비교기를 쓸 수 있다.

## 입력

각 JSONL 줄에는 표본 식별자와 토큰이 있어야 한다.

```json
{"id":"17","tokens":[{"surface":"Dogs","lemma":"dog","pos":"NOUN"}]}
```

`id` 대신 `line_id` 또는 `sample_id`를 사용할 수 있다. `tokens` 대신 앱 API와 같은
`blocks[].tokens` 또는 `result.blocks[].tokens`도 허용한다. 한국어와 일본어처럼 `morphs`가
있는 토큰은 `morphs`를 비교 및 검색 단위로 사용한다.

기존 `lemma_pack.db`를 기준으로 삼을 때 candidate의 숫자 ID와 `lines.line_id`가 같아야 한다.

## 실행

```bash
python3 preprocess/analyzer_quality/compare.py \
  --reference-db releases/en/en-v1.1.2/lemma_pack.db \
  --candidate /tmp/en-android.jsonl \
  --config preprocess/analyzer_quality/configs/en.json \
  --json-out /tmp/en-quality.json \
  --mismatches-out /tmp/en-mismatches.json
```

두 JSONL을 직접 비교할 수도 있다.

```bash
python3 preprocess/analyzer_quality/compare.py \
  --reference /tmp/de-electron.jsonl \
  --candidate /tmp/de-android.jsonl \
  --config /tmp/de-quality-config.json
```

출시 자동 검사에서는 최저 기준을 지정한다. 값의 단위는 퍼센트이며 하나라도 미달하면 종료
코드 1을 반환한다.

```bash
python3 preprocess/analyzer_quality/compare.py \
  --reference-db releases/en/en-v1.1.2/lemma_pack.db \
  --candidate /tmp/en-android.jsonl \
  --min-surface-exact 99 \
  --min-annotation-exact 80 \
  --min-db-hit 80
```

## 지표

- `Exact surface sequences`: 문장의 표면 토큰 배열이 완전히 같은 비율
- `Aligned surface tokens`: 토큰화가 달라도 같은 표면 토큰으로 정렬된 비율
- `Exact lemma+POS content tokens`: 정렬된 내용어의 lemma와 품사가 기존 분석과 같은 비율
- `Pack DB hits`: Android가 만든 `lemma_POS`가 기존 SQLite에 존재하는 비율

언어별 설정에는 Unicode 정규화, lemma 대소문자 통일, 양쪽 품사/lemma 대응표와 제외
품사/lemma를 넣을 수 있다. 분석기 고유 보정은 Android 어댑터에서 수행하고, 이 설정은 그
보정안을 실험하거나 서로 다른 태그셋을 비교하는 데 사용한다.

`exclude_punctuation_surfaces`와 `exclude_numeric_surfaces`를 켜면 각각 문장부호로만
구성된 token과 순수 숫자 token을 표면·annotation·DB 적중률 계산에서 모두 제외한다.
`exclude_x_pos_tokens`는 품사가 `X`인 token도 같은 방식으로 제외한다.

## macOS OpenNLP sidecar 비교

데스크톱 sidecar는 Android와 같은 공통 Java 분석 모듈을 사용한다. 아래 명령은 기존
언어팩 표본으로 Java 분석기의 lemma-pack DB 호환성과 cold/warm 속도, sidecar와 Java
runtime의 파일 크기를 기록한다.

먼저 sidecar를 빌드한다.

```bash
bash scripts/build-opennlp-sidecar.sh
python3 preprocess/analyzer_quality/run_desktop_opennlp.py \
  --language en --sample-size 1000 --iterations 5 \
  --json-out /tmp/en-desktop-opennlp.json \
  --mismatches-out /tmp/en-desktop-opennlp-mismatches.json
```

독일어와 러시아어도 같은 스크립트로 기록한다.

```bash
python3 preprocess/analyzer_quality/run_desktop_opennlp.py --language de --json-out /tmp/de-desktop-opennlp.json
python3 preprocess/analyzer_quality/run_desktop_opennlp.py --language ru --json-out /tmp/ru-desktop-opennlp.json
python3 preprocess/analyzer_quality/run_desktop_opennlp.py --language ja --json-out /tmp/ja-desktop-sudachi.json
python3 preprocess/analyzer_quality/run_desktop_opennlp.py --language ko --json-out /tmp/ko-desktop-kiwi.json
```

한국어는 Android와 동일한 Kiwi Java 규칙의 언어팩 DB 호환성, sidecar cold/warm 속도,
그리고 모델이 sidecar JAR에 포함되지 않았는지를 확인한다.
