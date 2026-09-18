---
title: Job 생성과 실행
weight: 30
---

#

이 문서는 새 복제 작업을 만들고 실행하는 과정을 설명합니다.

이 문서의 기본 예시는 **Source와 Target이 모두 `native` 서버인 경우**를 기준으로 합니다.  
다른 서버 유형도 선택할 수 있지만, 일반 사용자 관점에서는 먼저 `native` 구성을 익히는 편이 좋습니다.

## 새 Job 만들기

좌측 사이드바 상단의 `+` 버튼을 클릭하면 **New Replication Job** 화면이 열립니다.

![Job 생성 화면 전체](/images/job-form-overview.png)

## 1. Job 이름

`Job` 섹션에서 이름을 입력합니다.

- Job 이름은 반드시 입력해야 합니다.
- 영문, 숫자, `_`, `-`만 사용하는 것이 안전합니다.
- Job을 생성한 뒤에는 이름을 수정할 수 없습니다.

## 2. Source Database / Target Database

각각의 Database 카드에서 서버와 테이블을 선택합니다.

Job 화면에서 Database를 따로 선택하지는 않습니다. Job은 선택한 Server 프로필에 저장된 Database를 사용합니다.

### Source Database

- 복제할 데이터를 읽어 올 서버를 선택합니다.
- Source 선택 목록에는 일반적으로 `native`, `http` 서버만 표시됩니다.
- Source는 `READ_ONLY` 또는 `READ_WRITE` Database를 사용할 수 있습니다.
- Source 서버나 테이블을 바꾸면 컬럼 매핑과 메타 매핑이 초기화됩니다. Replication Target Condition은 `ALL`로 바뀌고, Data Pipeline Builder의 규칙은 지워집니다.

### Target Database

- 데이터를 보낼 서버를 선택합니다.
- 일반 Database Target은 `READ_WRITE` Database를 사용해야 합니다.
- Target에서는 `native`, `http`, `mqtt-api`, `mqtt-publish`를 사용할 수 있습니다.
- `mqtt-api`, `mqtt-publish` 서버는 Target에서만 선택됩니다.
- 일반 DB를 선택한 경우에는 대상 테이블을 선택합니다.
- `mqtt-publish` 서버를 선택한 경우에는 테이블 선택 대신 **Topic** 입력 칸이 나타납니다.
- 같은 Machbase Neo 인스턴스의 동일한 물리 테이블을 Source와 Target으로 지정할 수 없습니다.

테이블 선택 목록에는 선택한 Server 프로필의 Database에 있는 TAG/LOG 논리 테이블만 표시됩니다. 테이블은 owner별로 묶이고 각 항목에는 TAG 또는 LOG 배지가 표시됩니다. `SYS`가 아닌 owner의 테이블은 `OWNER.TABLE` 형식으로 표시되고 저장됩니다. mounted DB 또는 backup 테이블은 표시되지 않습니다.

`mqtt-publish`를 사용할 때는 Topic 형식을 함께 확인해야 합니다.

- 공백이 들어가면 안 됩니다.
- MQTT wildcard인 `+`, `#`를 사용할 수 없습니다.
- 앞이나 뒤가 `/`로 시작하거나 끝나면 안 됩니다.
- 일반적으로 영문자, 숫자, `.`, `_`, `-`, `/` 조합을 사용하는 것이 안전합니다.

## 3. Column Mapping

`Column Mapping`에서는 Source 컬럼을 Target 컬럼에 어떻게 대응시킬지 지정합니다.

- 같은 순서, 같은 이름으로 복제하지 않아도 됩니다.
- 필요한 컬럼만 활성화할 수 있습니다.
- 드래그로 순서를 조정할 수 있습니다.
- 타입이 다르면 경고 또는 오류 표시가 보일 수 있습니다.

실무에서는 먼저 Source/Target 테이블을 정확히 고른 뒤, 그 다음에 매핑을 손보는 편이 좋습니다.

![Column Mapping 화면](/images/job-form-column-mapping.png)

### TAG 메타데이터 동기화

TAG 테이블을 `native` 또는 `http` Target으로 복제하면, 데이터에 필요한 TAG 메타데이터가 먼저 자동으로 동기화됩니다.

- 신규 태그의 메타데이터가 준비된 뒤 해당 태그의 데이터가 저장됩니다.
- Job 실행 중 변경된 태그 이름과 메타데이터도 순차적으로 반영됩니다.
- 메타데이터 동기화에 문제가 있으면 데이터 저장이 대기할 수 있으므로 Live Logs에서 `meta_sync` 관련 메시지를 확인합니다.

## 4. Replication Target Condition

이 섹션은 **어떤 행만 복제할지** 결정합니다.

지원되는 조건은 다음과 같습니다.

- `ALL`
  - 모든 값을 복제합니다.
- `IN`
  - 지정한 값 목록만 복제합니다.
- `LIKE`
  - 패턴과 일치하는 값만 복제합니다.

`IN`을 사용할 때는 직접 값을 입력하거나 태그 선택 팝업에서 고를 수 있습니다.

## 5. Data Pipeline Builder

`Data Pipeline Builder`에서는 복제 중 값을 변형하거나 일부 값을 걸러낼 수 있습니다.

대표적인 예시는 다음과 같습니다.

- 문자열 앞에 접두어 붙이기
- 문자열 뒤에 접미어 붙이기
- 숫자에 bias / multiplier 적용
- 숫자 범위를 벗어난 값 필터링

이 섹션의 조건 블록은 `Replication Target Condition`에서 선택한 기준 컬럼과 연동됩니다.

주의할 점:

- Source 서버나 테이블을 바꾸면 파이프라인 규칙이 초기화됩니다.
- 숫자형 컬럼과 문자열 컬럼은 지원되는 변환 방식이 다릅니다.

## 6. Execution Settings

실행 방식과 읽기 주기를 조정합니다.

### Start Mode

- `Full (from RID 0)`
  - 처음부터 전체를 읽습니다.
- `Now (latest)`
  - 현재 시점 이후의 새 데이터만 따라갑니다.

### On Save Failure

- `Continue`
  - 저장 실패가 있어도 가능한 범위에서 계속 진행합니다.
- `Abort`
  - 저장 실패가 나면 중단합니다.

### Query Limit

- 한 번에 읽는 최대 행 수입니다.

### Poll Interval (ms)

- 새 데이터를 다시 확인하는 주기입니다.

## 7. Advanced Settings

고급 옵션입니다.

- `Retry Max Attempts`
  - 재시도 횟수
- `Retry Base Delay (ms)`
  - 초기 재시도 간격
- `Retry Max Delay (ms)`
  - 최대 재시도 간격

## 8. Logging Controls

로그 보존과 출력 수준을 정합니다.

- `Log Level`
  - TRACE, DEBUG, INFO, WARN, ERROR 중 선택
- `File Limit`
  - 보관할 로그 파일 개수

## 9. 저장 시 경고 확인

저장할 때 시스템은 자동으로 dry-run 검증을 수행합니다.  
해결되지 않은 오류가 있으면 저장할 수 없고, 치명적이지 않지만 확인이 필요한 경우에는 **Validation Warnings** 창이 뜹니다.

이 경우 사용자는 다음 중 하나를 선택합니다.

- `Cancel`
- `Save Anyway`

![Validation Warnings 화면](/images/job-form-validation-warnings.png)

## 생성 후 확인할 일

Job을 정상적으로 생성하면 서비스에 등록·기동됩니다. 생성 후 사이드바에서 새 Job을 선택하고 `running` 상태인지 확인합니다.
생성 직후에는 목록이 다시 읽히면서 다른 Job 상세가 메인 화면에 남아 있을 수 있습니다.

확인할 항목:

1. 사이드바에서 새로 만든 Job이 목록에 나타나는지 확인합니다.
2. 해당 Job을 클릭해서 상세 화면을 연 뒤, 상태가 `running` 또는 대시보드의 `REPLICATING` / `IDLE STATE`로 보이는지 확인합니다.
3. 필요하면 스위치로 정지하거나 다시 시작합니다.

`Register` 버튼이 따로 보이는 경우는 일반적인 흐름이 아니라 예외 상황에 가깝습니다.  
이 경우에는 [문제 해결]({{< relref "troubleshooting" >}})을 먼저 확인하는 편이 좋습니다.

## 수정과 삭제

- `Edit`
  - 정지된 Job만 수정하는 것이 안전합니다.
  - 실행 중인 Job은 편집 버튼이 비활성화될 수 있습니다.
- `Delete`
  - Job 설정, 서비스 등록, PID, checkpoint, 메타데이터 동기화 상태를 제거합니다.
  - 실행 중인 Job은 먼저 정지한 뒤 삭제하는 것이 일반적입니다.
  - 로그 파일은 Job과 함께 바로 삭제되지 않습니다. 삭제한 Job 화면에서는 Log Files를 다시 열 수 없으므로 필요한 로그는 삭제 전에 다운로드합니다.

## 사용자 주의사항

- Source 또는 Target 서버를 바꾸면 매핑을 다시 확인해야 합니다.
- Source 서버나 테이블을 바꾸면 Replication Target Condition과 Data Pipeline Builder를 다시 설정해야 합니다.
- `mqtt-api`, `mqtt-publish`는 Source 쪽에서 선택되지 않는 것이 정상입니다.
- Target이 `mqtt-publish`인 경우에는 Topic 값이 유효한지 반드시 확인해야 합니다.
- `Now`는 신규 데이터 추적에 적합하고, 초기 전체 복제가 필요하면 `Full`을 사용해야 합니다.
- Source와 Target이 같은 Machbase Neo 테이블을 가리키면 Job을 저장할 수 없습니다.

## 문서 이동

- [이전: Server 설정]({{< relref "server-settings" >}})
- [목차로 돌아가기]({{< relref "/" >}})
- [다음: 모니터링과 로그 확인]({{< relref "monitoring-and-logs" >}})
