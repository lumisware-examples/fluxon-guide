# Fluxon Developer Guide · Starter

[전체 프로젝트 다운로드](https://github.com/lumisware-examples/fluxon-guide/archive/refs/heads/main.zip) · [설치 방법](설치방법.md) · [강의 목록과 소스](강의목록.md) · [변경 이력](CHANGELOG.md)

**Fluxon Task**를 만들면서 Python 업무 모듈과 React 화면을 연결합니다. 전체 프로젝트를 한 번 내려받고 같은 폴더에서 실습하세요. 현재 010편까지의 소스가 포함되어 있습니다.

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

## PC 사양과 준비 사항

| 항목 | 실습 시작 기준 | 여유 있게 실습하려면 |
|---|---|---|
| CPU | 64비트 AMD64 또는 ARM64, 2코어 | 4코어 이상 |
| PC 메모리 | 8 GB | 16 GB 이상 |
| 디스크 여유 공간 | Docker 설치 후 10 GB | SSD 20 GB 이상 |
| Docker | Linux 컨테이너, **Compose 5.3.0 이상** | 사용 중인 OS가 지원하는 최신 안정 버전 |

위 사양은 소규모 실습을 위한 참고값입니다. 처음 실행할 때는 인터넷 연결이 필요합니다.

## 운영체제별 Docker 설치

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

## 실습 시작

[설치 방법](설치방법.md)에 따라 Docker와 화면 서버를 실행하세요. Python은 Docker에 포함되며 화면 실습에는 [Node.js](https://nodejs.org/) 22 이상과 npm을 권장합니다.

- [실습 홈](http://127.0.0.1:3000)에서 요청 파일 확인, 인사, 업무 제목을 선택합니다.
- Docker Desktop의 `flx-`로 시작하는 컨테이너는 Fluxon 서비스입니다. 나머지는 실습을 위해 함께 설치됩니다.
- MySQL과 S3 데이터는 각각 `data/mysql/`, `data/s3/`에 남습니다. 실습 폴더를 삭제하면 데이터도 삭제됩니다.

> 기존 영상의 편별 ZIP이 필요하다면 [이전 강의 자료](https://github.com/lumisware-examples/fluxon-guide/tree/c5a8fe10d1646434098f3eb482f71a8afeb4e42e/examples)를 사용하세요. 이전 프로젝트와 통합 프로젝트의 파일을 섞지 마세요.
