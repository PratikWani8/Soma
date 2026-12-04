# This is a simple test script to check the AI microservice endpoints.
import requests
import time

def test_ai_microservice():
    url = "http://127.0.0.1:8000"
    print(f"[Test] Checking AI Microservice at {url}...")
    try:
        health = requests.get(f"{url}/health", timeout=5).json()
        print("[Test Health]:", health)
        
        info = requests.get(f"{url}/model-info", timeout=5).json()
        print("[Test Model Info]:", info["modelName"], "Architecture:", info["architecture"])

        # Test prediction
        with open("../test-images/LROC_NAC_M1123456789RE_Shackleton_Rim_GSD0.50.png", "rb") as f:
            files = {"file": f}
            data = {
                "min_confidence": "0.30",
                "tile_size": "1024",
                "overlap_ratio": "0.20",
                "horizontal_resolution": "0.50",
                "vertical_resolution": "0.50"
            }
            pred = requests.post(f"{url}/predict", files=files, data=data, timeout=30).json()
            print("[Test Predict SUCCESS]:", pred["total_detections"], "boulders detected in", pred["inference_time_ms"], "ms")
            if pred["detections"]:
                print("  Sample:", pred["detections"][0]["detection_id"], "Conf:", pred["detections"][0]["confidence"], "EqDiam:", pred["detections"][0]["equivalent_diameter_m"], "m")
    except Exception as e:
        print("[Test Exception]:", e)

if __name__ == "__main__":
    test_ai_microservice()