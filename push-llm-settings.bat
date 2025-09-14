@echo off
echo Pushing LLM Settings to git repository...

cd bolna

git add .
git commit -m "Add LLM Settings feature with provider selection, model testing, and web call integration"
git push

echo.
echo LLM Settings code pushed to repository!
pause