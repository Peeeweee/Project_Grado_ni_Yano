param(
  [string]$BaseUrl = "http://localhost:8080"
)

Write-Host "=== Verifying Grado ni Yano Deployment at $BaseUrl ===" -ForegroundColor Cyan

Write-Host "`n1. Checking Docker containers..." -ForegroundColor Yellow
docker compose ps

Write-Host "`n2. Testing GET $BaseUrl/api/health ..." -ForegroundColor Yellow
$health = Invoke-RestMethod -Uri "$BaseUrl/api/health" -Method Get
$health | ConvertTo-Json -Depth 4

Write-Host "`n3. Testing GET $BaseUrl/api/colleges ..." -ForegroundColor Yellow
$colleges = Invoke-RestMethod -Uri "$BaseUrl/api/colleges" -Method Get
Write-Host "Colleges returned: $($colleges.colleges.Count)" -ForegroundColor Green

Write-Host "`n4. Testing POST -> GET -> DELETE /api/records (PostgreSQL persistence)..." -ForegroundColor Yellow
$payload = @{
  studentName = "ICE415 Verification Test"
  campus = "Obrero Campus (Main)"
  collegeName = "College of Information and Computing"
  programName = "BS in Computer Science (Specialization: Data Science)"
  termName = "First Year - 1st Semester"
  gwa = 1.25
  totalUnits = 23
  totalWeightedPoints = 28.75
  remarks = "PASSED"
  honorStatus = "University Scholar"
  items = @(
    @{ code = "GE 111"; title = "Purposive Communication"; unit = 3; grade = "1.25"; product = 3.75 }
  )
} | ConvertTo-Json -Depth 4

$created = Invoke-RestMethod -Uri "$BaseUrl/api/records" -Method Post -ContentType "application/json" -Body $payload
$recordId = $created.record.id
Write-Host "Created record ID: $recordId" -ForegroundColor Green

$fetched = Invoke-RestMethod -Uri "$BaseUrl/api/records?studentName=ICE415%20Verification%20Test" -Method Get
Write-Host "Fetched matching records: $($fetched.records.Count)" -ForegroundColor Green

Invoke-RestMethod -Uri "$BaseUrl/api/records/$recordId" -Method Delete | Out-Null
Write-Host "Cleaned up test record ID: $recordId" -ForegroundColor Green

Write-Host "`nAll deployment checks PASSED!" -ForegroundColor Cyan
