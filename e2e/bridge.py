"""Run from the backend root with its Python environment."""
import json
import sys
from contextlib import redirect_stdout

sys.path.insert(0, ".")
with redirect_stdout(sys.stderr):
    import app.conftest
    from app.tests import MedChainAPITestCase

    case = MedChainAPITestCase()
    try:
        case.setUp()
        for line in sys.stdin:
            request = json.loads(line)
            response = case.test_client.request(**request)
            print(json.dumps([response.status_code, response.text]), file=sys.__stdout__, flush=True)
    finally:
        case.doCleanups()
