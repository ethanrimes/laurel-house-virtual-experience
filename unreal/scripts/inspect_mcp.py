"""Run on the editor host over SSH. Prints MCP capabilities or calls an editor tool."""
import json
import sys
from urllib.request import Request, urlopen

headers = {'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream'}
def rpc(method, params, request_id):
    payload = dict(jsonrpc='2.0', method=method, params=params)
    if request_id:
        payload['id'] = request_id
    request = Request('http://127.0.0.1:8000/mcp', json.dumps(payload).encode(), headers)
    with urlopen(request, timeout=60) as response:
        if response.getheader('Mcp-Session-Id'):
            headers['Mcp-Session-Id'] = response.getheader('Mcp-Session-Id')
        if request_id:
            body = json.load(response)
            if 'error' in body:
                raise RuntimeError(body['error'])
            return body['result']

info = rpc('initialize', {'protocolVersion':'2025-06-18','clientInfo':{'name':'Laurel','version':'1'},'capabilities':{}},1)
rpc('notifications/initialized', {}, None)
if len(sys.argv)==1:
    print(info['serverInfo'])
    for tool in rpc('tools/list',{},2)['tools']:
        print(tool['name'], list(tool['inputSchema']['properties']))
else:
    print(json.dumps(rpc('tools/call', {'name':sys.argv[1], 'arguments':json.loads(sys.argv[2])}, 2)))
