# curl test commands (Git Bash / macOS / Linux)
Base URL: http://127.0.0.1:8000/api/students.php  — start with `php -S 127.0.0.1:8000`
On Windows Command Prompt, replace the single quotes around JSON with double quotes and escape inner quotes (\"), or use Postman.

## Valid requests
curl -i http://127.0.0.1:8000/api/students.php                     # 200 list
curl -i "http://127.0.0.1:8000/api/students.php?id=1"              # 200 one
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSIT","year_level":1}'   # 201
curl -i -X PUT "http://127.0.0.1:8000/api/students.php?id=1" -H "Content-Type: application/json" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSCS","year_level":2}'   # 200
curl -i -X DELETE "http://127.0.0.1:8000/api/students.php?id=1"    # 200
curl -i -X OPTIONS http://127.0.0.1:8000/api/students.php          # 204

## Edge cases
curl -i "http://127.0.0.1:8000/api/students.php?id=99999"          # 404 nonexistent
curl -i "http://127.0.0.1:8000/api/students.php?id=abc"            # 400 bad id
curl -i -X DELETE "http://127.0.0.1:8000/api/students.php?id=99999" # 404
curl -i -X DELETE http://127.0.0.1:8000/api/students.php            # 400 missing id
curl -i -X PUT "http://127.0.0.1:8000/api/students.php?id=99999" -H "Content-Type: application/json" -d '{"first_name":"A","last_name":"B","program":"BSIT","year_level":1}'   # 404
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"","last_name":"Reyes","program":"BSIT","year_level":1}'   # 422 empty first_name
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"A","last_name":"","program":"BSIT","year_level":1}'          # 422 empty last_name
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"A","last_name":"B","program":"BSBA","year_level":1}'          # 422 invalid program
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"A","last_name":"B","program":"BSIT","year_level":5}'          # 422 year 5
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{"first_name":"A","middle_initial":"XY","last_name":"B","program":"BSIT","year_level":1}'  # 422 middle initial
curl -i -X POST http://127.0.0.1:8000/api/students.php -H "Content-Type: application/json" -d '{bad json'   # 400 malformed JSON
curl -i -X PATCH "http://127.0.0.1:8000/api/students.php?id=2"      # 405 unsupported method

## 500 test (optional)
Temporarily set a wrong password in config/database.php, then GET the list: expect 500 {"error":"Database connection failed"} with no credentials or SQL in the response. Restore the password afterwards.
