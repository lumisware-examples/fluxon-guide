"""편집기용 선언입니다. 실행은 Docker Worker에서 합니다."""
from typing import Any, NoReturn

__all__ = ["FLXWork", "DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]

DEBUG: int
INFO: int
WARNING: int
ERROR: int
CRITICAL: int

class FLXWork:
    def FLX_LOG(self, level: int, msg: str, *args: object, exc_info: bool | None = None) -> None: ...
    def FLX_Return_Error(self, ret_code: int, ret_msg: str='', is_traceback: bool=False, **msg_params) -> NoReturn: ...
    def FLX_Return_Normal(self, _return: Any | None=None, ret_code: int=0, ret_msg: str='', **msg_params) -> NoReturn: ...
    def FLX_Check_Request_Data(self, field_name: str | None=None, convert_type: Any=None, is_exist: bool=True) -> None: ...
    def FLX_Get_Request_Data(self, field: str | None=None, convert_type: Any | None=None) -> Any | None: ...
