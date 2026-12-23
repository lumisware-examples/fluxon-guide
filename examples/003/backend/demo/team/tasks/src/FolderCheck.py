"""실습용 표시 문구를 확인합니다."""
from work_lib import FLXWork


class FolderCheck(FLXWork):
    def FLX_Main_Field_Check(self) -> None:
        self.FLX_Check_Request_Data("label")

    def FLX_Main_Work_Start(self) -> None:
        label = self.FLX_Get_Request_Data("label")
        if not isinstance(label, str) or not label.strip():
            self.FLX_Return_Error(11, "표시 문구를 입력하세요.")
        self.FLX_Return_Normal({"label": label.strip()})
