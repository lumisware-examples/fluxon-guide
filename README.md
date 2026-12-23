# Fluxon 개발자 실습 가이드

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

Docker로 실행하면 내 PC에 Gateway, Worker, Logger와 MySQL, Redis, Kafka, S3 호환 저장소가 함께 준비됩니다. Python과 데이터베이스를 PC에 따로 설치할 필요가 없으며, S3 실습에 실제 AWS 계정도 필요하지 않습니다.

> **개인 PC 실습 전용**
> 설정에는 공개된 실습용 계정이 포함됩니다. 실제 고객 데이터나 AWS 키를 넣지 마세요. 포트를 외부에 공개하거나 운영 환경에서 사용하지 마세요.

## 어떤 파일이 필요한가요?

영상 순서는 아직 확정되지 않았습니다. 아래 표에서 원하는 실습 주제를 선택하세요. 영상 구성이나 배포 자료가 바뀌면 이 안내도 함께 갱신합니다.

| 실습 목표 | 준비할 자료 | 필요한 프로그램 |
|---|---|---|
| 개발 환경을 시작하고 상태 확인 | `docker/compose.yaml` | Docker와 Compose |
| Python 제목 검사 | 위 YAML과 업무 보드 실습 ZIP | Docker와 Compose |
| React 업무 보드 | 업무 보드 실습 ZIP | [Node.js LTS와 npm](https://nodejs.org/) |
| DB·S3 접속, 업그레이드와 이전 | `docker/실행방법.txt` | 텍스트 편집기 |

[저장소](https://github.com/lumisware-examples/fluxon-guide)에서 필요한 파일을 열고 **Download raw file**을 선택하세요. Git을 설치할 필요는 없습니다. 위 경로에 파일이 아직 보이지 않는 경우 해당 실습 자료가 배포된 뒤 진행하세요.

**실습용 폴더를 따로 만들어** 그 안에 `compose.yaml`을 저장하세요. 파일 확장자가 `.yaml.txt`로 바뀌지 않았는지 확인하세요. 업무 보드 실습 ZIP은 같은 폴더에 압축을 풉니다. 기존 코드의 수정 사항은 먼저 백업하세요.

## 1. PC 사양과 준비 사항

| 항목 | 실습 시작 기준 | 여유 있게 실습하려면 |
|---|---|---|
| CPU | 64비트 AMD64 또는 ARM64, 2코어 | 4코어 이상 |
| PC 메모리 | 8 GB | 16 GB 이상 |
| 디스크 여유 공간 | Docker 설치 후 10 GB | SSD 20 GB 이상 |
| Docker | Linux 컨테이너, **Compose 5.3.0 이상** | 사용 중인 OS가 지원하는 최신 안정 버전 |

CPU 코어 수, 메모리, 디스크 용량은 소규모 실습을 위한 추정치입니다. 최소 사양의 PC에서 성능을 검증하지는 않았습니다. Apple Silicon Mac에서 측정한 이미지 7개의 크기 합계는 약 4.6 GB이고, 유휴 상태의 컨테이너 메모리 합계는 약 1.3 GiB였습니다. OS, Docker 가상 머신, 편집기와 실습 데이터가 사용하는 공간은 별도로 필요합니다.

- 처음 실행할 때 이미지를 내려받을 인터넷 연결이 필요합니다.
- 초기 설정에 [Compose의 pre_start](https://docs.docker.com/reference/compose-file/services/#pre_start)를 사용합니다. Compose 버전이 낮으면 YAML을 읽는 단계에서 실패할 수 있습니다.
- macOS Apple Silicon에서 기동과 데이터 유지까지 확인했습니다. Windows와 Linux는 아래 설치 안내를 참고하세요. 두 OS에서의 실기 검증은 아직 진행하지 않았습니다.

## 2. 운영체제별 Docker 설치

### Windows

1. BIOS 또는 UEFI에서 가상화가 켜져 있는지 확인합니다. [Docker Desktop 설치 요건](https://docs.docker.com/desktop/setup/install/windows-install/)에 맞는 Windows와 WSL 2가 필요합니다.
2. PowerShell에서 `wsl --version`을 확인합니다. WSL이 없다면 관리자 PowerShell에서 `wsl --install`을 실행하고 안내에 따라 재부팅합니다. 기존 WSL은 `wsl --update`로 갱신할 수 있습니다.
3. Docker Desktop을 설치하고 실행합니다. Linux 컨테이너 모드에서 **Settings → Resources → WSL Integration**에 사용할 배포판을 선택합니다.
4. Ubuntu 등 WSL 터미널에서 `mkdir -p ~/fluxon-lab`을 실행합니다. `cd ~/fluxon-lab` 후 `explorer.exe .`으로 폴더를 열어 파일을 넣으세요. 이후 명령은 같은 WSL 터미널에서 실행합니다.

MySQL과 S3가 로컬 폴더를 사용하므로 [Docker의 WSL 권장 사항](https://docs.docker.com/desktop/features/wsl/best-practices/)에 따라 WSL 내부에 실습 폴더를 두는 편이 좋습니다. 이 경우 데이터도 WSL 배포판 안에 저장됩니다.

### macOS

1. [Docker Desktop 설치 페이지](https://docs.docker.com/desktop/setup/install/mac-install/)에서 Apple Silicon 또는 Intel에 맞는 설치 파일을 받습니다.
2. Docker를 응용 프로그램 폴더에 설치하고 실행합니다. Docker 엔진이 준비될 때까지 기다립니다.
3. 터미널에서 `mkdir -p ~/fluxon-lab`, `cd ~/fluxon-lab`, `open .`을 차례로 실행해 파일을 넣습니다. 폴더 공유 요청이 표시되면 실습 폴더에 대한 접근을 허용하세요.

### Linux

1. [Docker Engine 설치 안내](https://docs.docker.com/engine/install/)에서 사용하는 배포판을 선택하고 Docker Engine과 [Compose 플러그인](https://docs.docker.com/compose/install/linux/)을 설치합니다. [Ubuntu 설치 절차](https://docs.docker.com/engine/install/ubuntu/)도 참고할 수 있습니다.
2. Docker 데몬을 시작하고 현재 계정이 Docker를 사용할 수 있는지 확인합니다.
3. 터미널에서 `mkdir -p ~/fluxon-lab`과 `cd ~/fluxon-lab`을 실행하고 파일을 넣습니다. 실습 계정에 쓰기 권한이 있는 디렉터리를 사용하세요.

## 3. 실행하고 확인하기

`compose.yaml`을 저장한 폴더에서 아래 명령을 한 줄씩 실행합니다.

```sh
docker version
docker compose version
docker compose config -q
```

`docker version`에 Client와 Server가 모두 표시되고 Compose가 5.3.0 이상인지 확인하세요. 마지막 명령은 설정이 유효하면 아무것도 출력하지 않습니다. SeaweedFS 이미지를 처음 받을 때는 [Docker Hardened Images 인증 안내](https://docs.docker.com/dhi/how-to/use/)에 따라 `docker login dhi.io`로 로그인하세요.

**실행 명령은 한 줄입니다.**

```sh
docker compose up -d
```

`docker compose ps -a`로 7개 서비스가 모두 `healthy`인지 확인합니다. 첫 실행에는 이미지 다운로드와 MySQL·Kafka 초기화 시간이 필요합니다. `starting`이면 잠시 후 다시 확인하세요. 초기화용 임시 컨테이너는 성공 후 자동 삭제됩니다.

브라우저에서 [Gateway 상태 확인](http://127.0.0.1:9999/readyz)을 열면 **READY**가 표시됩니다. 이 주소는 연결 상태를 확인하는 용도입니다. 업무 보드 화면은 4절의 React 예제로 실행합니다.

| 컨테이너 | 역할 | PC에서 접속할 주소 |
|---|---|---|
| `flx-gateway` | 업무 요청 접수 | `http://127.0.0.1:9999` |
| `flx-worker` | Python 업무 모듈 실행 | Docker 내부 전용 |
| `flx-logger` | 로그 기록 | `./logs/`에서 확인 |
| `redis` | 세션과 캐시 | Docker 내부 전용 |
| `kafka` | 메시지 전달 | Docker 내부 전용 |
| `mysql` | MySQL 8.0 데이터베이스 | `127.0.0.1:8306` |
| `s3` | SeaweedFS S3 호환 저장소 | `http://127.0.0.1:8333` |

MySQL의 데이터베이스와 사용자, Fluxon DB 풀 이름은 모두 `demo`입니다. S3 버킷은 `flx-demo`, 리전은 `us-east-1`입니다. 실습 계정과 접속 예시는 `docker/실행방법.txt`에서 확인하세요. Worker 안에서는 각각 `mysql:8306`과 `http://s3:8333`을 사용합니다.

## 4. 업무 제목 검사와 React 업무 보드 실습

압축을 풀고 실습 폴더 바로 아래에 `backend`와 `frontend`가 있는지 확인하세요. 두 예제는 독립적으로 실행됩니다.

### Python 업무 모듈

`backend/demo/team/tasks/src/CheckTitle.py`가 있는지 확인한 뒤 `compose.yaml`이 있는 폴더에서 실행합니다.

```sh
docker compose exec worker python /app/tester.py demo team tasks CheckTitle test
```

기본 요청 파일은 `backend/demo/team/tasks/test/CheckTitle.json`입니다. 성공하면 `error_code`와 `response_data.ret_code`가 모두 `0`이고 결과의 `title`은 **기획안 검토**입니다.

### React 업무 보드

Node.js와 npm을 설치한 뒤 실습 폴더에서 새 터미널을 열고 실행합니다.

```sh
cd frontend
npm ci
npm start
```

[업무 보드 열기](http://127.0.0.1:4173)에서 공백만 입력해 오류 메시지를 확인한 뒤 제목을 입력해 보세요. 모의 응답을 사용하므로 Docker 없이 실행할 수 있고 새 항목은 DB에 저장되지 않습니다. 종료할 때는 터미널에서 Ctrl+C를 누릅니다.

## 5. 데이터 저장 위치와 종료

아래 경로는 모두 **실행한 compose.yaml이 있는 폴더**를 기준으로 합니다. 최초 기동 시 필요한 폴더가 자동으로 생성됩니다.

```text
fluxon-lab/
├── compose.yaml
├── backend/demo/    Python 업무 모듈
├── frontend/        React 소스
├── logs/            Fluxon 로그
└── data/
    ├── mysql/       MySQL 데이터 파일
    └── s3/          SeaweedFS 객체와 메타데이터
```

- **종료**할 때는 `docker compose down`, **다시 시작**할 때는 같은 폴더에서 `docker compose up -d`를 실행합니다.
- MySQL과 S3 데이터는 PC에 남습니다. Redis 세션과 캐시, Kafka의 미처리 메시지는 재시작하면 사라집니다.
- 인증정보와 개인키는 별도의 Docker 볼륨에 남습니다. 일반 종료 시 `-v`를 붙이면 이 볼륨이 삭제되므로 주의하세요.
- S3 파일은 버킷에서 조회하고 MySQL은 SQL 클라이언트로 확인하세요. 내부 파일을 직접 수정하지 마세요. 다른 PC로 옮길 때는 SQL 덤프와 S3 클라이언트를 사용하세요.
- YAML만 다른 폴더에 복사하면 새 데이터 폴더가 만들어집니다. 기존 Docker 데이터 볼륨을 쓰던 분은 교체 전에 `실행방법.txt`의 이전 절차를 확인하세요.
- 실습 자료를 공유할 때 `data/`, `logs/`, 개인 키와 인증 파일을 제외하세요.

## 6. 문제가 생겼을 때

```sh
docker compose ps -a
docker compose logs --tail=80 worker gateway logger mysql s3 redis kafka
```

| 증상 | 먼저 확인할 내용 |
|---|---|
| Docker에 연결할 수 없음 | Docker Desktop이나 Docker 데몬이 실행 중인지 확인합니다. |
| `pre_start` 설정 오류 | Compose 5.3.0 이상인지 확인합니다. 기존 `docker-compose` 대신 `docker compose`를 사용합니다. |
| 이미지 다운로드 오류 | Docker Hub, GHCR, DHI 접속과 로그인 상태를 확인합니다. |
| 이름이나 포트 충돌 | `docker ps -a`로 동일한 컨테이너 이름과 8306·8333·9999 포트 사용 여부를 확인합니다. 기존 컨테이너를 임의로 삭제하지 마세요. |
| MySQL·S3 권한 오류 | OS의 폴더 공유 설정, 쓰기 권한, Linux의 SELinux 정책을 확인합니다. Windows에서는 WSL 내부 경로를 권장합니다. |
| Python 예제 파일을 찾을 수 없음 | ZIP 안의 `backend`가 `compose.yaml` 바로 옆에 있는지 확인합니다. |
| `READY`가 표시되지 않음 | `docker compose logs --tail=80 gateway redis`로 두 서비스의 상태를 확인합니다. |

문의할 때는 사용 중인 OS, `docker compose version`, 원인을 보여 주는 오류 문구를 함께 알려 주세요. 비밀번호, 토큰, 개인키와 고객 데이터는 가려 주세요.
