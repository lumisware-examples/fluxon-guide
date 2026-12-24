# Fluxon 개발자 실습 가이드

**[compose.yaml 다운로드](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/compose.yaml)** · [설치 방법](설치방법.md)

처음 설치할 때는 Git 설치 없이 `compose.yaml` 파일 하나만 받으면 됩니다. 앞으로 계속 사용할 실습 폴더에 저장하세요.

## Fluxon이란?

**Fluxon(플럭슨)은 Python으로 작성한 업무 로직을 서비스로 실행하는 백엔드 플랫폼입니다.** Gateway가 요청을 받으면 Worker가 해당 업무 모듈을 실행하고 Logger가 처리 기록을 남깁니다.

### Kubernetes(K8s)에서 운영할 때의 장점

**CPU 사용률이 낮아도 대기 업무가 쌓이면 해당 고객사의 Worker를 늘릴 수 있습니다.** 예를 들어 한 고객사의 대량 주문이 몰리면 다른 고객사의 Worker 수는 그대로 두고 주문이 몰린 쪽의 처리 용량만 늘릴 수 있습니다.

| 동작 | 기본 설정에서의 처리 방식 |
|---|---|
| 확장 판단 | Fluxon이 **5초마다** 고객사별 대기 업무와 실행 중인 작업을 확인합니다. 추가 용량이 필요하면 Kubernetes 자동 확장기(HPA)의 최소 Worker Pod 수를 높입니다. |
| 장애 감지와 복구 | 기동을 마친 컨테이너의 생존 상태를 **15초마다** 검사합니다. 한 번 실패하면 Kubernetes가 해당 컨테이너의 재시작 절차를 시작합니다. |
| 서비스 복귀 | 준비 상태를 **3초 주기**로 검사해 **2회 연속 성공**한 Pod를 준비 완료로 판단합니다. 새 버전도 준비 상태를 확인하면서 순차적으로 배포합니다. |

위 수치는 Kubernetes 운영 환경의 기본 판단·검사 주기입니다. 실제 확장이나 복구가 끝나는 시간은 노드 여유 용량, 이미지 다운로드, 기존 컨테이너 종료와 새 컨테이너 기동 시간에 따라 달라집니다. 아래 로컬 Docker 실습에는 이 자동 확장 정책이 적용되지 않습니다.

## 이 저장소에서 실습할 내용

영상 강의를 따라 React로 업무 보드 화면을 만들고, Python으로 작성한 업무 제목 검사 코드를 Worker에서 실행해 봅니다.

Docker를 실행하면 실습에 필요한 프로그램이 함께 준비됩니다. Python은 따로 설치할 필요가 없습니다.

> 개인 PC에서만 실습하고 실제 고객 정보나 비밀번호는 사용하지 마세요.

### 영상별 실습 예제

[설치](설치방법.md)를 마친 뒤 원하는 편의 ZIP 하나를 받으세요.

| 강의 | 다운로드 | 소스 보기 |
|---|---|---|
| 003 예제 소스 복사와 폴더 연결 | [003_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/003_examples.zip) | [003](examples/003) |
| 004 개발 도구 준비하기 | [004_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/004_examples.zip) | [004](examples/004) |
| 005 첫 업무 모듈 만들기 | [005_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/005_examples.zip) | [005](examples/005) |
| 006 테스터에서 Python 코드 실행하기 | [006_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/006_examples.zip) | [006](examples/006) |
| 007 Docker 로그와 PC에 저장된 로그 보기 | [007_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/007_examples.zip) | [007](examples/007) |
| 008 개발용 배포와 첫 화면 테스트 | [008_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/008_examples.zip) | [008](examples/008) |
| 009 React로 업무 입력 화면 만들기 | [009_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/009_examples.zip) | [009](examples/009) |
| 010 버튼을 누르면 어떤 요청이 갈까? | [010_examples.zip](https://github.com/lumisware-examples/fluxon-guide/raw/refs/heads/main/examples/010_examples.zip) | [010](examples/010) |

수정한 파일은 백업한 뒤 압축을 풀고 `backend`와 `frontend`의 내용을 `compose.yaml` 옆의 같은 이름 폴더에 합치세요. 기존 `data`와 설정은 그대로 둡니다.

004편은 편집기에서 `backend`를 열고, Node.js와 npm이 준비되면 `frontend`에서 `npm ci`, `npm start`를 차례로 실행하세요. 브라우저에서 `backend/demo/team/tasks/test/ToolCheck.json`을 선택하면 `ToolCheck · Fluxon 004`가 표시됩니다. 이 화면은 JSON을 PC에서만 읽습니다.

005~008편은 `backend/demo/team/tasks` 안의 `src/HelloFluxon.py`와 `test/HelloFluxon.json`을 사용합니다. `compose.yaml`이 있는 폴더에서 실행하세요.

```sh
docker compose exec -T worker python /app/tester.py demo team tasks HelloFluxon test
```

요청 파일의 `request_data.name`을 바꾸고 저장한 뒤 같은 명령으로 인사말을 확인하세요. 006편의 `frontend` 폴더에는 비교용 요청 파일 세 개가 있습니다.

007편은 테스터에서 `인사말 생성 시작`을 찾으세요. `docker compose logs --tail=30 -f worker`에서 기동 기록을 확인한 뒤 Ctrl+C를 누르고 `logs/demo/guide-worker.log`와 비교하세요.

008편은 테스트가 끝나면 아래 순서로 개발용 배포와 화면 실행을 진행하세요. Node.js 22 이상과 npm을 권장합니다.

```sh
docker compose exec -T worker python /app/tester.py demo team tasks HelloFluxon src-deploy
cd frontend
npm ci
npm start
```

[로컬 화면](http://127.0.0.1:4173)에서 **인사 요청**을 누르세요. 화면의 `cid`로 Worker 로그를 검색할 수 있습니다. Python 코드를 수정하면 `compose.yaml` 폴더에서 테스트와 개발용 배포를 다시 실행하세요. 예제 서버는 이 PC의 Docker 실습 전용입니다.

**009·010편**은 각 편의 ZIP 하나로 실행할 수 있습니다. 이전 화면 서버를 종료한 뒤 `compose.yaml`이 있는 폴더에서 시작하세요. Node.js 22 이상과 npm을 권장합니다.

```sh
docker compose exec worker python /app/tester.py demo team tasks EchoTitle test
docker compose exec worker python /app/tester.py demo team tasks EchoTitle src-deploy
cd frontend/title-lab
npm ci
npm run build
npm start
```

[업무 제목 화면](http://127.0.0.1:3000)에서 제목을 입력하고 **등록**을 누르세요. 제목을 돌려받으며 DB에는 저장하지 않습니다. 010편은 서버를 켜 둔 채 새 터미널의 `frontend/title-lab`에서 `node check.mjs`를 실행하세요. 예상 상태 코드는 순서대로 200, 400, 400, 403입니다.


## 1. PC 사양과 준비 사항

| 항목 | 실습 시작 기준 | 여유 있게 실습하려면 |
|---|---|---|
| CPU | 64비트 AMD64 또는 ARM64, 2코어 | 4코어 이상 |
| PC 메모리 | 8 GB | 16 GB 이상 |
| 디스크 여유 공간 | Docker 설치 후 10 GB | SSD 20 GB 이상 |
| Docker | Linux 컨테이너, **Compose 5.3.0 이상** | 사용 중인 OS가 지원하는 최신 안정 버전 |

위 사양은 소규모 실습을 위한 참고값입니다. 처음 실행할 때는 인터넷 연결이 필요합니다.

## 2. 운영체제별 Docker 설치

### Windows

1. BIOS 또는 UEFI에서 가상화가 켜져 있는지 확인합니다. [Docker Desktop 설치 요건](https://docs.docker.com/desktop/setup/install/windows-install/)에 맞는 Windows와 WSL 2가 필요합니다.
2. PowerShell에서 `wsl --version`을 확인합니다. WSL이 없다면 관리자 PowerShell에서 `wsl --install`을 실행하고 안내에 따라 재부팅합니다. 기존 WSL은 `wsl --update`로 갱신할 수 있습니다.
3. Docker Desktop을 설치하고 실행합니다. Linux 컨테이너 모드에서 **Settings → Resources → WSL Integration**에 사용할 배포판을 선택합니다.
4. Ubuntu 등 WSL 터미널에서 `mkdir -p ~/fluxon-lab`을 실행합니다. `cd ~/fluxon-lab` 후 `explorer.exe .`으로 폴더를 열어 파일을 넣으세요. 이후 명령은 같은 WSL 터미널에서 실행합니다.

Windows에서는 [Docker 권장 사항](https://docs.docker.com/desktop/features/wsl/best-practices/)에 따라 WSL 안에 실습 폴더를 두세요.

### macOS

1. [Docker Desktop 설치 페이지](https://docs.docker.com/desktop/setup/install/mac-install/)에서 Apple Silicon 또는 Intel에 맞는 설치 파일을 받습니다.
2. Docker를 응용 프로그램 폴더에 설치하고 실행합니다. Docker 엔진이 준비될 때까지 기다립니다.
3. 터미널에서 `mkdir -p ~/fluxon-lab`, `cd ~/fluxon-lab`, `open .`을 차례로 실행해 파일을 넣습니다. 폴더 공유 요청이 표시되면 실습 폴더에 대한 접근을 허용하세요.

### Linux

1. [Docker Engine 설치 안내](https://docs.docker.com/engine/install/)에서 사용하는 배포판을 선택하고 Docker Engine과 [Compose 플러그인](https://docs.docker.com/compose/install/linux/)을 설치합니다. [Ubuntu 설치 절차](https://docs.docker.com/engine/install/ubuntu/)도 참고할 수 있습니다.
2. Docker 데몬을 시작하고 현재 계정이 Docker를 사용할 수 있는지 확인합니다.
3. 터미널에서 `mkdir -p ~/fluxon-lab`과 `cd ~/fluxon-lab`을 실행하고 파일을 넣습니다. 실습 계정에 쓰기 권한이 있는 디렉터리를 사용하세요.

## 3. 실행하고 확인하기

[compose.yaml](compose.yaml)을 저장한 실습 폴더에서 터미널을 열고 아래 명령을 한 줄씩 실행하세요.

```sh
docker version
docker compose version
docker compose config -q
```

`docker version`에 Client와 Server가 모두 표시되고 Compose가 5.3.0 이상인지 확인하세요. 마지막 명령은 설정이 유효하면 아무것도 출력하지 않습니다.

다음 명령으로 실습 환경을 시작하세요.

```sh
docker compose up -d
```

처음에는 필요한 파일을 내려받느라 시간이 걸립니다. [실행 상태 확인](http://127.0.0.1:9999/readyz)을 열어 **READY**가 표시되면 준비가 끝난 것입니다.

Docker Desktop에서 이름이 `flx-`로 시작하는 항목은 Fluxon 서비스입니다. 나머지는 실습에 필요한 프로그램으로 함께 설치됩니다.

## 4. 데이터 저장 위치와 종료

실습 데이터는 `compose.yaml`이 있는 폴더의 `data/`에 저장됩니다. 실습을 마치면 같은 폴더에서 아래 명령을 실행하세요.

```sh
docker compose down
```

실습 파일과 저장한 데이터는 그대로 남습니다. 다음 강의에서는 같은 폴더에서 `docker compose up -d`를 실행하세요.

## 5. 문제가 생겼을 때

- **Docker에 연결되지 않으면** Docker가 실행 중인지 확인하세요.
- **설정 파일을 찾을 수 없으면** 터미널을 연 폴더에 `compose.yaml`이 있는지 확인하세요.
- **예제가 실행되지 않으면** 압축을 푼 폴더가 한 단계 더 생기지 않았는지 확인하세요.

자세한 해결 방법은 [설치 방법](설치방법.md)을 참고하세요.
