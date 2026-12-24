"""실습용 이름을 받아 인사말을 만듭니다."""
from work_lib import FLXWork, DEBUG, INFO, WARNING, ERROR, CRITICAL


class HelloFluxon(FLXWork):
    def FLX_Main_Field_Check(self) -> None:
        self.FLX_Check_Request_Data("name")

    def FLX_Main_Work_Start(self) -> None:
        self.FLX_LOG(INFO, "인사말 생성 시작")
        name = self.FLX_Get_Request_Data("name")
        if not isinstance(name, str) or not name.strip():
            self.FLX_Return_Error(11, "이름을 입력하세요.")
        self.FLX_Return_Normal({"message": f"안녕하세요, {name.strip()}님!"})
