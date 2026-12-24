from work_lib import *


class EchoTitle(FLXWork):
    def FLX_Main_Field_Check(self) -> None:
        self.FLX_Check_Request_Data("title")

    def FLX_Main_Work_Start(self) -> None:
        title = self.FLX_Get_Request_Data("title")
        if not isinstance(title, str) or not title.strip():
            self.FLX_Return_Error(11, "제목을 입력하세요.")
        if len(title) > 60:
            self.FLX_Return_Error(12, "제목은 60자 이내로 입력하세요.")
        self.FLX_LOG(INFO, "EchoTitle 정상 처리")
        self.FLX_Return_Normal({"title": title})
