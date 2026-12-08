B=http://127.0.0.1:8000/api/students.php
J='Content-Type: application/json'
echo "== GET all";            curl -i "$B"
echo "== GET id=1";           curl -i "$B?id=1"
echo "== GET id=99999 (404)"; curl -i "$B?id=99999"
echo "== GET id=abc (400)";   curl -i "$B?id=abc"
echo "== POST valid (201)";   curl -i -X POST "$B" -H "$J" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSIT","year_level":1}'
echo "== POST empty first_name (422)"; curl -i -X POST "$B" -H "$J" -d '{"first_name":"","last_name":"Reyes","program":"BSIT","year_level":1}'
echo "== POST BSBA / year 5 (422)";    curl -i -X POST "$B" -H "$J" -d '{"first_name":"A","last_name":"B","program":"BSBA","year_level":5}'
echo "== POST malformed JSON (400)";   curl -i -X POST "$B" -H "$J" -d '{bad json'
echo "== PUT id=1 (200)";     curl -i -X PUT "$B?id=1" -H "$J" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSCS","year_level":2}'
echo "== DELETE id=1 (200)";  curl -i -X DELETE "$B?id=1"
echo "== DELETE id=1 again (404)"; curl -i -X DELETE "$B?id=1"
echo "== PATCH (405)";        curl -i -X PATCH "$B?id=2"
echo "== Filter program=BSIT";  curl -i "$B?program=BSIT"
echo "== Pagination";           curl -i "$B?limit=5&offset=5"
echo "== Search";               curl -i "$B?search=rey"
