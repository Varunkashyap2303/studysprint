FROM python:3.11-slim

WORKDIR /srv

# Copy dependency list and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY app ./app
COPY run.sh .

# Expose FastAPI port
EXPOSE 8080

CMD ["bash", "run.sh"]
