"""Classification indicative selon la position verticale du visage."""
import cv2

CAMERA_INDEX = 0

cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)
if cascade.empty():
    raise RuntimeError("Detecteur de visage introuvable")

camera = cv2.VideoCapture(CAMERA_INDEX)
if not camera.isOpened():
    raise RuntimeError("Camera inaccessible : verifier CAMERA_INDEX et les autorisations")

window = "Detection de taille (Q pour quitter)"
cv2.namedWindow(window)
cv2.createTrackbar("Seuil (%)", window, 50, 100, lambda value: None)

try:
    while True:
        ok, frame = camera.read()
        if not ok:
            print("Lecture de la camera impossible")
            break

        hauteur, largeur = frame.shape[:2]
        seuil = cv2.getTrackbarPos("Seuil (%)", window) / 100.0
        ligne = int(hauteur * seuil)
        cv2.line(frame, (0, ligne), (largeur, ligne), (255, 255, 0), 2)

        gris = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gris = cv2.equalizeHist(gris)
        visages = cascade.detectMultiScale(
            gris, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40)
        )

        for x, y, w, h in visages:
            centre_y = y + h // 2
            position = centre_y / hauteur
            classe = "PETITE" if position > seuil else "GRANDE"
            couleur = (0, 0, 255) if classe == "PETITE" else (0, 200, 0)
            cv2.rectangle(frame, (x, y), (x + w, y + h), couleur, 2)
            cv2.circle(frame, (x + w // 2, centre_y), 4, couleur, -1)
            cv2.putText(frame, f"{classe} | y={position:.0%}",
                        (x, max(22, y - 10)), cv2.FONT_HERSHEY_SIMPLEX,
                        0.6, couleur, 2)

        cv2.imshow(window, frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break
finally:
    camera.release()
    cv2.destroyAllWindows()
