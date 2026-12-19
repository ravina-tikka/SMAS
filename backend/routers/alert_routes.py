from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import schemas, models, database, auth

router = APIRouter(
    prefix="/alerts",
    tags=["Alerts"]
)

@router.post("/", response_model=schemas.AlertResponse, status_code=status.HTTP_201_CREATED)
def create_alert(
    alert: schemas.AlertCreate, 
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    try:
        new_alert = models.Alert(
            user_id=current_user.id,
            emergency_type=alert.emergency_type,
            latitude=alert.latitude,
            longitude=alert.longitude,
            status=models.AlertStatus.PENDING
        )
        db.add(new_alert)
        db.commit()
        db.refresh(new_alert)
        return new_alert
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create alert: {str(e)}")

@router.get("/my-alerts", response_model=List[schemas.AlertResponse])
def get_my_alerts(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    try:
        alerts = db.query(models.Alert).filter(models.Alert.user_id == current_user.id).order_by(models.Alert.created_at.desc()).all()
        return alerts
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch alerts: {str(e)}")

@router.put("/cancel/{alert_id}", response_model=schemas.AlertResponse)
def cancel_alert(
    alert_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    try:
        alert = db.query(models.Alert).filter(
            models.Alert.id == alert_id, 
            models.Alert.user_id == current_user.id
        ).first()
        
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
            
        if alert.status != models.AlertStatus.PENDING:
            raise HTTPException(status_code=400, detail="Only Pending alerts can be cancelled")
            
        alert.status = models.AlertStatus.CANCELLED
        db.commit()
        db.refresh(alert)
        return alert
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to cancel alert: {str(e)}")
