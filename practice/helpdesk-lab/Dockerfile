# helpdesk-lab image. For scanning practice only (Lessons 11.4, 11.5 and 12.2): never push or deploy it.
# PLANTED (Lesson 12.2): a moving tag, no USER (so it runs as root), and the whole folder copied in
FROM python:latest
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
EXPOSE 5050
CMD ["python", "app.py"]
